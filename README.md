# nat64.xyz

Public list of free NAT64/DNS64 providers with live status: [nat64.xyz](https://nat64.xyz)

Run by [level66.network](https://level66.network/), which is also one of the listed providers.

## Add or change a provider

Edit [`data/providers.yaml`](data/providers.yaml) and open a pull request.

```yaml
- name: Example Networks
  url: https://example.net/nat64        # optional
  terms: https://example.net/terms      # optional, terms or usage policy
  location: Germany / Frankfurt
  dns64: ["2001:db8::64"]
  prefixes: ["2001:db8:64::/96"]
  dot: [dns64.example.net]              # optional
  doh: ["https://example.net/dns-query"] # optional
  remarks: Registration required        # optional
```

The status column comes from the [UptimeRobot status page](https://stats.uptimerobot.com/GQ5RyTJLKZ). A provider shows a status once its monitor IDs are listed under `monitors`; without them it shows a dash.

## Development

The site is built with [Hugo](https://gohugo.io/). CI uses the version set in [`.github/workflows/hugo.yaml`](.github/workflows/hugo.yaml).

    hugo server                  # preview locally
    node --test tests/*.test.mjs # build and check the site

A push to `main` deploys to GitHub Pages.

## Design

`themes/nat64.xyz/assets/css/tokens.css`, the fonts and the icons are copied from the level66.network brand repository. Change them there first, then copy.
