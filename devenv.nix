{ pkgs, ... }:

{
  # Load environment variables from .env when present
  dotenv.enable = true;

  # Node.js
  languages.javascript = {
    enable = true;
    npm = {
      enable = true;
      install.enable = true;
    };
  };

  packages = [
    pkgs.git
  ];

  # Run `devenv up` to start Next.js dev server and GraphQL codegen watcher together
  processes = {
    dev.exec = "npm run dev";
    graphql.exec = "npm run graphql:watch";
  };

  enterShell = ''
    echo "rheinklang/website dev shell (node $(node -v), npm $(npm -v))"
  '';
}
