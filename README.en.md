# Öğrenci Asistanı (Student Assistant)

[Türkçe](README.md)

A free, ad-free and open source study tracker and question archive for students in high school and above (13+). You record your study time and results, archive your mistakes, and compare your progress with your own past. It does not solve questions for you and never compares you with others.

> **Status:** In development. It is not in the app stores yet; version 0.1 is being prepared.

## What it does

- **Study:** Add your own subjects and topics. Sessions have pause, breaks and switching subjects. No time is lost if the app closes.
- **Results:** Enter the number of questions, correct and wrong; blanks are worked out for you. You can correct times and results later.
- **Mistakes:** Archive photos of questions you got wrong or left blank, and add an attempt each time you try again.
- **Report:** Study time, success rate and subjects by day, week, month or a range you choose.
- Turkish and English, following your phone's language.

Screens from the design draft, in Turkish (the records in them are examples):

<img src="docs/taslak/01-calis.png" width="220" alt="Draft of the Study screen"> <img src="docs/taslak/08-yanlislarim.png" width="220" alt="Draft of the Mistakes screen"> <img src="docs/taslak/10-rapor.png" width="220" alt="Draft of the Report screen">

## Your data

Records and question photos stay on your phone. The app currently sends no data to the internet and needs no account. For 0.1, syncing records (never photos) through an optional account is planned.

## Run it on your computer

You need Node.js (22.13+, 24.3+ or 26+) and [Expo Go](https://expo.dev/go) with SDK 58 support on your phone.

```bash
git clone https://github.com/yektaemirkopan/ogrenci-asistani.git
cd ogrenci-asistani
npm install
npx expo start
```

Scan the QR code with your phone. On an iPhone, sign in with the same free Expo account on the computer (`npx expo login`) and in Expo Go. If Windows PowerShell blocks `npx`, type `npx.cmd`.

Checks:

```bash
npm run typecheck
npm run lint
npm test
```

## Code layout

Built with React Native, Expo, TypeScript, Expo Router and SQLite.

| Folder | Contents |
|---|---|
| `src/app/` | Screens and navigation |
| `src/features/`, `src/components/` | Parts of screens |
| `src/db/` | Database migrations and queries |
| `src/lib/` | Time, result and report calculations |
| `src/i18n/` | Turkish and English texts |
| `docs/PROJE.md` | Decisions, data model and roadmap (Turkish) |

## AI contribution

Most of the code and documentation in this project was written with Claude Code by Anthropic. The developer makes the product decisions and tries the app on their own phone. Commits with AI contributions say so. The app itself contains no AI.

## License

[MIT](LICENSE)
