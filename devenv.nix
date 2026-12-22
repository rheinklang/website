{ pkgs, ... }:

{
  # Load environment variables from .env when present
  dotenv.enable = true;

  # Node.js 22 LTS + pnpm
  languages.javascript = {
    enable = true;
    package = pkgs.nodejs_22;
    pnpm = {
      enable = true;
      install.enable = true;
    };
  };

  packages = [
    pkgs.git
  ];

  # Run `devenv up` to start Next.js dev server and GraphQL codegen watcher together
  processes = {
    dev.exec = "pnpm run dev";
    graphql.exec = "pnpm run graphql:watch";
  };

  enterShell = ''
    echo "rheinklang/website dev shell (node $(node -v), pnpm $(pnpm -v))"
  '';
}
