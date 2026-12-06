# MoraWeb

An independent experiment in **AI-assisted web development**, **prompt engineering**, and agent-based software development. Five Czech-language websites apply the same workflow to different design and interaction problems.

[**Open the live portfolio →**](https://ajtakdan.github.io/MoraWeb/)

![MoraWeb and four fictional business websites, shown through real project captures](docs/banner.jpg)

## Explore the websites

| Website | What you can try |
| --- | --- |
| [MoraWeb](moraweb/) | Browse the portfolio, switch between desktop and mobile previews, and open the interactive demos. |
| [Tichý střih](tichy-strih/) · Hair salon | Browse hair services and prices, open the photo gallery, and select a service in a simulated booking flow. |
| [Lume Basso](lume-basso/) · Italian restaurant | Filter the menu and choose a date, time, and party size in a simulated reservation. |
| [Letokres](letokres/) · Bespoke joinery | Filter the project catalogue, open a project detail, and carry the selected project into a local inquiry demo. |
| [PROTITAH](protitah/) · Fitness centre | Compare plans, browse the weekly class schedule, and simulate a membership selection. |

MoraWeb is a noncommercial portfolio. The four businesses are fictional. Demo interactions take place in the browser and do not send inquiries, create bookings, or process purchases.

## Screenshots

| MoraWeb | Tichý střih |
| --- | --- |
| [![MoraWeb noncommercial portfolio website](docs/screenshots/moraweb.jpg)](docs/screenshots/moraweb.jpg) | [![Tichý střih salon website](docs/screenshots/tichy-strih.jpg)](docs/screenshots/tichy-strih.jpg) |
| **Lume Basso** | **Letokres** |
| [![Lume Basso restaurant website](docs/screenshots/lume-basso.jpg)](docs/screenshots/lume-basso.jpg) | [![Letokres workshop website](docs/screenshots/letokres.jpg)](docs/screenshots/letokres.jpg) |
| **PROTITAH** | |
| [![PROTITAH fitness website](docs/screenshots/protitah.jpg)](docs/screenshots/protitah.jpg) | |

## How it was made

AjtakDan directed the portfolio and chose the release scope. AI contributed substantially to the project briefs, design iterations, implementation, imagery, and QA. The agent titles describe roles in the workflow.

| Role | Contribution |
| --- | --- |
| **Strategy** | Defined the fictional businesses, the audience for each site, and the interaction each demo should make easy. |
| **Prompt Engineer** | Turned the strategy into implementation briefs covering visual direction, content, responsive behaviour, and acceptance criteria. |
| **Developer + QA** | Implemented the sites from the briefs, iterated on the builds, and checked layouts, navigation, and the demo interactions. QA findings informed subsequent revisions. |

## Technology

- **HTML, CSS, and vanilla JavaScript** for the public sites, including native dialogs and responsive images.
- **JSON and Node.js ES modules** for data-driven content and dependency-free static builds.
- **Node.js test runner** for the restaurant calendar and reservation-time rules.
- **WebP, WOFF2, and OpenAI ImageGen** for optimised illustrations and local typography. See [asset credits](THIRD_PARTY.md) for provenance and font notices.

## Run locally

Requires **Node.js 20 or later**. No package installation is needed.

```sh
npm start
```

Open [http://127.0.0.1:4177/](http://127.0.0.1:4177/) for the full portfolio. The root command builds the four demos, bundles them with MoraWeb, and starts the preview server. Use `npm run build` to generate the static site in `moraweb/dist/`, or `npm test` to run the restaurant tests.

To preview a single demo, run its command from the repository root.

| Website | Command | Port |
| --- | --- | --- |
| MoraWeb, with all four demos | `npm start` | 4177 |
| Tichý střih | `npm --prefix tichy-strih start` | 4173 |
| Lume Basso | `npm --prefix lume-basso start` | 4174 |
| Letokres | `npm --prefix letokres start` | 4175 |
| PROTITAH | `npm --prefix protitah start` | 4176 |

Use `PORT=4180 npm start` or prepend `PORT=4180` to a demo command to change its preview port.

## Repository layout

```text
moraweb/           Portfolio landing page, project data, and integrated build
tichy-strih/       Hair salon
lume-basso/        Restaurant, including reservation-time tests
letokres/          Joinery catalogue
protitah/          Fitness centre
docs/              Screenshots and portfolio banner
scripts/           Root build entry point
.github/workflows/ GitHub Pages deployment
```

The projects keep their source templates, styles, assets, and data in their respective folders. The demo return links are enabled by the integrated build, which serves the portfolio and all four sites together.
