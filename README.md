# Goals App

App personal (Henri) për menaxhim taskash, projektesh, rutinash dhe kohe — ndërtuar sipas
`goals-app-spec-final.md`. React Native + Expo (TypeScript).

## Si të startosh

```bash
npm install
npx expo start
```

Skano QR-in me Expo Go (Android/iOS) ose shtyp `i` / `a` për simulator.

> Ky projekt është ndërtuar dhe testuar strukturalisht në këtë sesion, por s'është ekzekutuar
> brenda një simulatori real (nuk ka akses në mjedis React Native këtu). Rekomandohet:
> `npm install` dhe një `npx expo start` i shpejtë për të kapur ndonjë gabim import-i lokal.

## Çfarë është implementuar (1-për-1 me spec-in)

- **Menu 1 — Sot**: stack kartash me sfond solid sipas kategorisë, swipe djathtas = check
  (me confetti + celebrim kur mbaron lista), swipe majtas = popup "Fshije fare" / "S'e bëra sot".
  Fjali motivuese ditore (deterministike sipas datës, jo random — s'përsëritet shpejt).
- **Menu 2 — Krijo Task**: formë e plotë (titull, kategori me chips + shtim kategorie të re
  me ngjyrë automatike nga paleta e zgjeruar, datë, orë opsionale, shënime, projekt prind opsional).
- **Menu 3 — Kalendar**: pamje mujore me pikë nën datat me evente, animacion "puff" (zoom shkurtim)
  kur prek datën, kalim te pamja **timeline** (vijë vertikale + pika, item aktual i highlight-uar
  solid, të tjerët të lehta), buton "Mbrapa" (jo swipe) që kthehet te muaji.
- **Menu 4 — Daily Routine & Projektet**: orar pune për çdo ditë të javës + "Ditë pushimi",
  rutina recurring me ditë+orë+streak, CRUD projektesh me taska + ring progresi.
- **Menu 5 — Dashboard**: % javore sipas kategorie (bar chart i thjeshtë), streaks aktive,
  kategoria e lënë pas dore (krahasim javë-me-javë), ring progresi për çdo projekt.
- **Streaks**: thyhet vetëm te "S'e bëra sot"; s'thyhet në ditë pushimi.
- **Onboarding**: 4 hapat e plotë (mirëseerdhje → orari bazë → rutina e parë skip-able → njoftime).
- **Persistencë lokale**: AsyncStorage (gati për migrim te Supabase më vonë, siç thuhet në spec §8).

## Çfarë është thjeshtuar / lënë si "next step" teknik

- **Notifications**: përdoret `expo-notifications` (jo `notifee`). Kërkesa e permission-it
  dhe handler-i bazë janë vendosur, por **s'janë skeduluar akoma** njoftimet reale (07:00
  motivuese + reminder 30 min para task-ut me action buttons "Shtyje 15 min" / "Shëno të kryer").
  `notifee` jep action buttons inline më të mira se `expo-notifications` — nëse duhet 1-për-1
  siç e specifikon dokumenti, rekomandohet `npx expo prebuild` + shtim i `@notifee/react-native`
  (kërkon dev build, s'punon në Expo Go të pastër).
- **Konfeti**: implementuar me `react-native-reanimated` (view-based), jo `lottie-react-native`,
  sepse s'kishim asset `.json` real për lottie. Funksionon vizualisht njësoj (burst + fade),
  por nëse do animacion Lottie specifik, mund të zëvendësohet `Confetti.tsx` me një komponent
  `LottieView` + asset nga LottieFiles.
- **Flip card 3D** (Daily Routine edit) dhe disa nuanca animacioni dytësore (breathing pulse,
  shimmer progress bar, trophy pop-in te 100% projekt) s'janë shtuar akoma — struktura e kodit
  (Reanimated + shared values) e lejon shtimin e tyre lehtë te komponentët përkatës.
- **Widget home-screen, timezone handling, backup/sync (Supabase), lidhja me Kuletra**: siç
  thuhet vetë në spec §8, janë lënë qëllimisht jashtë fazës së parë.

## Struktura e projektit

```
App.tsx
src/
  theme.ts                # ngjyra, spacing, tipografi
  types/index.ts           # modeli i të dhënave (Project, Routine, Task, Category, AgendaItem)
  data/defaults.ts         # kategoritë default, fjalitë motivuese, muajt/ditët shqip
  utils/agenda.ts           # agregimi Projekte+Rutina+Taska → AgendaItem për çdo datë
  utils/date.ts, id.ts
  context/AppContext.tsx   # state global + AsyncStorage + të gjitha veprimet (CRUD, streaks)
  components/               # TaskCard, CategoryChip, ProgressRing, Confetti
  screens/                  # 5 menutë + Onboarding + CreateTask + TaskDetails
  navigation/RootNavigator.tsx
```

## Instalim varësish shtesë (nëse `npm install` nuk i zgjidh automatikisht)

Nëse `expo` CLI ankohet për versione, ekzekuto:

```bash
npx expo install react-native-gesture-handler react-native-reanimated react-native-screens \
  react-native-safe-area-context react-native-svg @react-native-async-storage/async-storage \
  expo-notifications expo-haptics expo-status-bar expo-build-properties
```

kjo siguron versionet e sakta për SDK-në e Expo-s që përdor projekti.
