namespace LottiePlayer;

static class Program
{
    [STAThread]
    static void Main(string[] args)
    {
        ApplicationConfiguration.Initialize();
        var files = args.Where(a => !string.IsNullOrWhiteSpace(a) && File.Exists(a)).ToArray();
        Application.Run(new PlayerForm(files));
    }
}