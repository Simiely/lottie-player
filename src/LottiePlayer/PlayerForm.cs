using System.Runtime.InteropServices;
using System.Text.Json;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace LottiePlayer;

public sealed class PlayerForm : Form
{
    private readonly WebView2 _web = new();
    private readonly string[] _startupFiles;

    [DllImport("dwmapi.dll")]
    private static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int value, int size);

    public PlayerForm(string[] startupFiles)
    {
        _startupFiles = startupFiles;
        Text = "Lottie 播放器";
        StartPosition = FormStartPosition.CenterScreen;
        Size = new Size(1220, 820);
        MinimumSize = new Size(880, 600);
        BackColor = Color.FromArgb(14, 16, 21);
        KeyPreview = true;

        _web.Dock = DockStyle.Fill;
        _web.DefaultBackgroundColor = Color.FromArgb(14, 16, 21);
        _web.AllowExternalDrop = true;
        Controls.Add(_web);

        Load += async (_, _) => await InitAsync();
    }

    protected override void OnHandleCreated(EventArgs e)
    {
        base.OnHandleCreated(e);
        try
        {
            int on = 1;
            // DWMWA_USE_IMMERSIVE_DARK_MODE
            DwmSetWindowAttribute(Handle, 20, ref on, sizeof(int));
        }
        catch { }
    }

    private async Task InitAsync()
    {
        try
        {
            var wwwRoot = Path.Combine(AppContext.BaseDirectory, "wwwroot");
            if (!Directory.Exists(wwwRoot))
            {
                MessageBox.Show("找不到 wwwroot 文件夹，请确认它与 LottiePlayer.exe 在同一目录。", "Lottie 播放器", MessageBoxButtons.OK, MessageBoxIcon.Error);
                Close();
                return;
            }

            var userData = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "LottiePlayer", "WebView2");
            var env = await CoreWebView2Environment.CreateAsync(null, userData);
            await _web.EnsureCoreWebView2Async(env);

            var core = _web.CoreWebView2;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.IsZoomControlEnabled = false;
            core.SetVirtualHostNameToFolderMapping("lottie.local", wwwRoot, CoreWebView2HostResourceAccessKind.Allow);

            core.NavigationStarting += (_, e) =>
            {
                if (!e.Uri.StartsWith("https://lottie.local/", StringComparison.OrdinalIgnoreCase))
                    e.Cancel = true;
            };
            core.WebMessageReceived += OnWebMessage;
            core.NavigationCompleted += async (_, e) =>
            {
                if (!e.IsSuccess) return;
                await SendStartupFilesAsync();
            };
            core.NewWindowRequested += (_, e) => e.Handled = true;

            _web.Source = new Uri("https://lottie.local/player.html");
        }
        catch (Exception ex)
        {
            MessageBox.Show("初始化 WebView2 失败：\n" + ex.Message + "\n\n可尝试安装 Microsoft Edge WebView2 Runtime。", "Lottie 播放器", MessageBoxButtons.OK, MessageBoxIcon.Error);
            Close();
        }
    }

    private async Task SendStartupFilesAsync()
    {
        foreach (var raw in _startupFiles)
        {
            try
            {
                var path = Path.GetFullPath(raw);
                if (!File.Exists(path)) continue;
                var info = new FileInfo(path);
                if (info.Length > 80 * 1024 * 1024) continue;
                var text = await File.ReadAllTextAsync(path);
                var payload = JsonSerializer.Serialize(new { type = "loadFile", name = info.Name, text });
                _web.CoreWebView2.PostWebMessageAsJson(payload);
            }
            catch { }
        }
    }

    private void OnWebMessage(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        try
        {
            using var doc = JsonDocument.Parse(e.WebMessageAsJson);
            var root = doc.RootElement;
            if (!root.TryGetProperty("type", out var t)) return;
            switch (t.GetString())
            {
                case "toggleFullScreen":
                    if (FormBorderStyle == FormBorderStyle.None)
                    {
                        FormBorderStyle = FormBorderStyle.Sizable;
                        WindowState = FormWindowState.Normal;
                    }
                    else
                    {
                        FormBorderStyle = FormBorderStyle.None;
                        WindowState = FormWindowState.Maximized;
                    }
                    break;
                case "minimize":
                    WindowState = FormWindowState.Minimized;
                    break;
                case "exitFullScreen":
                    FormBorderStyle = FormBorderStyle.Sizable;
                    WindowState = FormWindowState.Normal;
                    break;
            }
        }
        catch { }
    }
}