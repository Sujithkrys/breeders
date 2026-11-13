import "./index.css";
import { Composition } from "remotion";
import { CluesoMcp45 } from "./clueso-mcp/CluesoMcp45";
import { FPS, HEIGHT, TOTAL_UNITS, WIDTH } from "./clueso-mcp/theme";
import { CluesoLaunch } from "./clueso-launch/CluesoLaunch";
import { TOTAL as CLUESO_UNITS } from "./clueso-launch/theme";
import { PineLaunch } from "./pine-launch/PineLaunch";
import { TOTAL as LAUNCH_UNITS } from "./pine-launch/theme";
import { PinePro } from "./pine-pro/PinePro";
import { TOTAL_UNITS as PINE_UNITS } from "./pine-pro/theme";
import { COOKED, Cooked } from "./guava/Cooked";
import { PINE_COOKED, PineCooked } from "./pine-cooked/Cooked";
import { APPLE_PAY, ApplePayIndia } from "./apple-pay/ApplePay";
import { ARGON, GeminiArgon } from "./gemini-argon/Argon";
import { ClaudeSonnet, SONNET } from "./claude-sonnet/Sonnet";
import { SonnetStyle } from "./claude-sonnet/Style";
import { ClaudeSonnetShort, SHORT } from "./claude-sonnet/Short";
import { CLAUDE30, ClaudeSonnet30 } from "./claude-sonnet/ClaudePine";
import { ClaudeDemo, DEMO } from "./claude-sonnet/Demo";
import { SonnetDemoFrames } from "./claude-sonnet/DemoFrames";
import { ClaudeSonnetDemo, SONNET_DEMO } from "./claude-sonnet/SonnetDemo";
import { ApplePayProof } from "./apple-pay/Proof";
import { ApplePayStyle } from "./apple-pay/Style";
import { DotsProto, PlacesProof } from "./apple-pay/DotsProto";
import { SarvamLive } from "./sarvam-live/SarvamLive";
import { FPS as SL_FPS, HEIGHT as SL_H, TOTAL_SEC as SL_SEC, WIDTH as SL_W } from "./sarvam-live/theme";
import { LogoCheck } from "./brand/LogoCheck";
import { LOGO_INV, LogoInverse } from "./brand/LogoInverse";
import { MustangFrames } from "./mustang/Frames";
import { MustangRealFrames } from "./mustang/RealFrames";
import { MustangWorldFrames } from "./mustang/WorldFrames";
import { MUSTANG, MustangBeatIt } from "./mustang/Film";
import { BEATME, MustangBeatMe } from "./mustang/BeatMe";
import { FLOWCUT, MustangFlowCut } from "./mustang/FlowCut";
import { RAJINI_FILMS, RajiniFilms } from "./rajini/films/RajiniFilms";
import { RAJINI_FILMS_LOOKS, RajiniFilmsLooks } from "./rajini/films/Looks";
import { PRABHAS_TEST, PrabhasTest } from "./prabhas/Archive";
import { LIFT_LOOKS, LiftLooks } from "./lift/Looks";
import { PEOPLE_TEST, PeopleTest } from "./lift/PeopleTest";
import { LIFT_FILM, LiftFilm } from "./lift/LiftFilm";
import { LIFT_COVER, LiftCover } from "./lift/Cover";
import { LIFT_COVER_V2, LIFT_COVER_V2_WIDE, LiftCoverV2, LiftCoverV2Wide } from "./lift/CoverV2";
import { LIFT3_LOOKS, Lift3Looks } from "./lift3/Looks";
import { EH_LOOKS, EarthHoleLooks } from "./earthhole/Looks";
import { EH3_BOARD, EarthHole3Board } from "./earthhole3d/Board";
import { MOON_BOARD, MoonBoard } from "./moon/Board";
import { HUMANS_TEST, HumansTest } from "../kathavitu/humans/src/Test";
import { HUMANS_BOARD, HumansBoard } from "../kathavitu/humans/src/Board";
import { HUMANS_FILM, HumansFilm } from "../kathavitu/humans/src/Film";
import { CHECK_T, HumansFilmCheck } from "../kathavitu/humans/src/FilmCheck";
import { HumansOneShot, HumansOneShotCheck, ONE_CHECK, ONE_SHOT } from "../kathavitu/humans/src/OneShot";
import { HUMANS_COVER, HumansCover, HumansCoverPlates } from "../kathavitu/humans/src/Cover";
import { ELDER_TEST, ElderTest } from "./elder/ElderTest";
import { POWER_LOOK, PowerLook } from "../kathavitu/power/src/Look";
import { POWER_LOOK2, PowerLook2 } from "../kathavitu/power/src/Look2";
import { BEAT_COUNT, POWER_FILM, PowerFilm, PowerFilmCheck } from "../kathavitu/power/src/Film";
import { HUMANS_ANIMALS, HumansAnimals } from "../kathavitu/humans/src/AnimalSheet";
import { MOON_STORY, MoonStory } from "./moon/Story";
import { MOON_FILM, MoonFilm, MoonPlate } from "./moon/Film";
import { MOON_PLATE, MoonPlate as FlowPlate } from "./moon/Plate";
import { MOON_MECH, MoonMech } from "./moon/Mech";
import { FLOW_FILM, MoonFlow } from "./moon/Flow";
import { MOON_COVER, MoonCover } from "./moon/Cover";
import { DAVINCI, DAVINCI_PREVIEW, DAVINCI_SHEET, DAVINCI_SHORT, DaVinciFilm, DaVinciPlate, DaVinciSheet, DaVinciShort } from "./davinci/Film";
import { CYCLONE_LOOKS, CycloneLooks } from "./cyclone/Looks";
import { CYCLONE_FRAMES, CycloneFrames } from "./cyclone/Frames";
import { CYCLONE_FILM, CycloneFilm } from "./cyclone/Film";
import { CYCLONE_LAB, CycloneLab } from "./cyclone2/LabComp";
import { CYCLONE_FILM2, CycloneFilm2 } from "./cyclone2/Film2";
import { CHAR_SHEET, CharSheet } from "./cyclone2/CharSheet";
import { GLB_SHEET, GlbSheet } from "./cyclone2/glbsheet";
import { RAJINI_ESHEET, RajiniEsheet } from "./rajini/films/Esheet";
import { SpotifyStems, STEMS_FILM } from "./spotify-stems/StemsFilm";
import { YAAD, YaadFilm } from "./yaad/YaadFilm";
import { HUKUM, HukumReel } from "./hukum/HukumReel";
import { HUKUM_DEMO, HukumDemo } from "./hukum/Demo";
import { LOOKS, RajiniLooks } from "./hukum/Looks";
import { RajiniSpecimen, SPECIMEN } from "./hukum/Specimen";
import { AUTO_DEMO, AutoDemo } from "./rajini/AutoDemo";
import { AUTO_DRIVE, AutoDrive } from "./rajini/AutoDrive";
import { RAJINI, RajiniReel } from "./rajini/RajiniReel";
import { PORTRAIT_DEMO, PortraitDemo } from "./rajini/PortraitDemo";
import { RAJINI_DOTS, RajiniDots } from "./rajini/RajiniDots";
import { SHEET, ThalaivarSheet } from "./rajini/ThalaivarSheet";
import { FIGMA, FigmaMotion } from "./figma-motion/FigmaMotion";
import { ELON, ElonReel } from "./elon/ElonReel";
import { CAT, CatReel } from "./catreel/CatReel";
import { CAT2, CatReel2 } from "./catreel2/CatReel2";
import { SKIP, SkipReel } from "./skipreel/SkipReel";
import { SKIP2, SkipReel2 } from "./skipreel/SkipReel2";
import { SFX_REEL, SfxReel } from "./sfxreel/SfxReel";
import { FRAMER_LOOKS, FramerLooks } from "./framer/Looks";
import { FRAMER_BOARD, FramerBoard } from "./framer/Board";
import { FRAMER_FILM, FramerFilm } from "./framer/FramerFilm";
import { CM_LOOKS, ClaudeMadeLooks } from "./claudemade/Looks";
import { CLAUDE_MADE, ClaudeMade } from "./claudemade/Film";
import { TYPE_LOOKS, TypeLooks } from "./claudemade/TypeLooks";
import { PALETTE_TEST, PaletteTest } from "./claudemade/Palettes";
import { CHROME_LOOKS, ChromeLooks } from "./claudemade/ChromeLooks";
import { MATTE_LOOKS, MatteLooks } from "./claudemade/MatteLooks";
import { TYPE_TEST, TypeTest } from "./claudemade/TypeTest";
import { VIRAL, Viral } from "./claudemade/Viral";
import { VIRAL2, Viral2 } from "./claudemade/Viral2";
import { CALIB, Calib } from "./claudemade/Calib";
import { FULL, ClaudeFull } from "./claudemade/Full";
import { loadFonts, toFrames } from "./utils";
import { POL_TEST, PolavaramTest } from "../kathavitu/polavaram/src/Test";
import { POL_FRAMES, PolavaramFrames } from "../kathavitu/polavaram/src/Frames";
import { POL_F24, PolavaramFrames24 } from "../kathavitu/polavaram/src/Frames24";
import { POL_FILM, PolavaramFilm } from "../kathavitu/polavaram/src/Film";
import { POL_DIVERSION_10, PolavaramDiversion10 } from "../kathavitu/polavaram/src/Diversion10";
import { POL_DIAPHRAGM_10, PolavaramDiaphragm10 } from "../kathavitu/polavaram/src/Diaphragm10";

loadFonts();

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="ClaudeFull" component={ClaudeFull} durationInFrames={Math.round(FULL.seconds * FULL.fps)} fps={FULL.fps} width={FULL.width} height={FULL.height} />
      <Composition id="Calib" component={Calib} durationInFrames={CALIB.seconds * CALIB.fps} fps={CALIB.fps} width={CALIB.width} height={CALIB.height} />
      <Composition id="ClaudeViral2" component={Viral2} durationInFrames={Math.round(VIRAL2.seconds * VIRAL2.fps)} fps={VIRAL2.fps} width={VIRAL2.width} height={VIRAL2.height} />
      <Composition id="ClaudeViral" component={Viral} durationInFrames={Math.round(VIRAL.seconds * VIRAL.fps)} fps={VIRAL.fps} width={VIRAL.width} height={VIRAL.height} />
      <Composition id="TypeTest" component={TypeTest} durationInFrames={TYPE_TEST.frames} fps={TYPE_TEST.fps} width={TYPE_TEST.width} height={TYPE_TEST.height} />
      <Composition id="MatteLooks" component={MatteLooks} durationInFrames={MATTE_LOOKS.frames} fps={MATTE_LOOKS.fps} width={MATTE_LOOKS.width} height={MATTE_LOOKS.height} />
      <Composition id="ChromeLooks" component={ChromeLooks} durationInFrames={CHROME_LOOKS.frames} fps={CHROME_LOOKS.fps} width={CHROME_LOOKS.width} height={CHROME_LOOKS.height} />
      <Composition id="PaletteTest" component={PaletteTest} durationInFrames={PALETTE_TEST.frames} fps={PALETTE_TEST.fps} width={PALETTE_TEST.width} height={PALETTE_TEST.height} />
      <Composition id="TypeLooks" component={TypeLooks} durationInFrames={TYPE_LOOKS.frames} fps={TYPE_LOOKS.fps} width={TYPE_LOOKS.width} height={TYPE_LOOKS.height} />
      <Composition id="ClaudeMade" component={ClaudeMade} durationInFrames={CLAUDE_MADE.seconds * CLAUDE_MADE.fps} fps={CLAUDE_MADE.fps} width={CLAUDE_MADE.width} height={CLAUDE_MADE.height} />
      <Composition id="ClaudeMadeLooks" component={ClaudeMadeLooks} durationInFrames={CM_LOOKS.frames} fps={CM_LOOKS.fps} width={CM_LOOKS.width} height={CM_LOOKS.height} />
      <Composition id="FramerFilm" component={FramerFilm} durationInFrames={FRAMER_FILM.seconds * FRAMER_FILM.fps} fps={FRAMER_FILM.fps} width={FRAMER_FILM.width} height={FRAMER_FILM.height} />
      <Composition id="FramerBoard" component={FramerBoard} durationInFrames={FRAMER_BOARD.frames} fps={FRAMER_BOARD.fps} width={FRAMER_BOARD.width} height={FRAMER_BOARD.height} />
      <Composition id="FramerLooks" component={FramerLooks} durationInFrames={FRAMER_LOOKS.frames} fps={FRAMER_LOOKS.fps} width={FRAMER_LOOKS.width} height={FRAMER_LOOKS.height} />
      <Composition id="SfxReel" component={SfxReel} durationInFrames={SFX_REEL.seconds * SFX_REEL.fps} fps={SFX_REEL.fps} width={SFX_REEL.width} height={SFX_REEL.height} />
      <Composition id="CatReel" component={CatReel} durationInFrames={Math.round(CAT.seconds * CAT.fps)} fps={CAT.fps} width={CAT.width} height={CAT.height} />
      <Composition id="CatReel2" component={CatReel2} durationInFrames={Math.round(CAT2.seconds * CAT2.fps)} fps={CAT2.fps} width={CAT2.width} height={CAT2.height} />
      <Composition id="SkipReel" component={SkipReel} durationInFrames={Math.round(SKIP.seconds * SKIP.fps)} fps={SKIP.fps} width={SKIP.width} height={SKIP.height} />
      <Composition id="SkipReel2" component={SkipReel2} durationInFrames={Math.round(SKIP2.seconds * SKIP2.fps)} fps={SKIP2.fps} width={SKIP2.width} height={SKIP2.height} />
      <Composition id="ElonReel" component={ElonReel} durationInFrames={Math.round(ELON.seconds * ELON.fps)} fps={ELON.fps} width={ELON.width} height={ELON.height} />
      <Composition id="FigmaMotion" component={FigmaMotion} durationInFrames={Math.round(FIGMA.seconds * FIGMA.fps)} fps={FIGMA.fps} width={FIGMA.width} height={FIGMA.height} />
      <Composition id="ThalaivarSheet" component={ThalaivarSheet} durationInFrames={SHEET.frames} fps={SHEET.fps} width={SHEET.width} height={SHEET.height} />
      <Composition id="RajiniDots" component={RajiniDots} durationInFrames={Math.round(RAJINI_DOTS.seconds * RAJINI_DOTS.fps)} fps={RAJINI_DOTS.fps} width={RAJINI_DOTS.width} height={RAJINI_DOTS.height} />
      <Composition id="PortraitDemo" component={PortraitDemo} durationInFrames={Math.round(PORTRAIT_DEMO.seconds * PORTRAIT_DEMO.fps)} fps={PORTRAIT_DEMO.fps} width={PORTRAIT_DEMO.width} height={PORTRAIT_DEMO.height} />
      <Composition id="RajiniReel" component={RajiniReel} durationInFrames={Math.round(RAJINI.seconds * RAJINI.fps)} fps={RAJINI.fps} width={RAJINI.width} height={RAJINI.height} />
      <Composition id="AutoDrive" component={AutoDrive} durationInFrames={Math.round(AUTO_DRIVE.seconds * AUTO_DRIVE.fps)} fps={AUTO_DRIVE.fps} width={AUTO_DRIVE.width} height={AUTO_DRIVE.height} />
      <Composition id="AutoDemo" component={AutoDemo} durationInFrames={Math.round(AUTO_DEMO.seconds * AUTO_DEMO.fps)} fps={AUTO_DEMO.fps} width={AUTO_DEMO.width} height={AUTO_DEMO.height} />
      <Composition id="RajiniSpecimen" component={RajiniSpecimen} durationInFrames={SPECIMEN.frames} fps={SPECIMEN.fps} width={SPECIMEN.width} height={SPECIMEN.height} />
      <Composition id="RajiniLooks" component={RajiniLooks} durationInFrames={LOOKS.frames} fps={LOOKS.fps} width={LOOKS.width} height={LOOKS.height} />
      <Composition id="HukumDemo" component={HukumDemo} durationInFrames={Math.round(HUKUM_DEMO.seconds * HUKUM_DEMO.fps)} fps={HUKUM_DEMO.fps} width={HUKUM_DEMO.width} height={HUKUM_DEMO.height} />
      <Composition id="HukumReel" component={HukumReel} durationInFrames={Math.round(HUKUM.seconds * HUKUM.fps)} fps={HUKUM.fps} width={HUKUM.width} height={HUKUM.height} />
      <Composition id="YaadFilm" component={YaadFilm} durationInFrames={Math.round(YAAD.seconds * YAAD.fps)} fps={YAAD.fps} width={YAAD.width} height={YAAD.height} />
      <Composition id="SpotifyStems" component={SpotifyStems} durationInFrames={Math.round(STEMS_FILM.seconds * STEMS_FILM.fps)} fps={STEMS_FILM.fps} width={STEMS_FILM.width} height={STEMS_FILM.height} />
      <Composition id="RajiniEsheet" component={RajiniEsheet} durationInFrames={RAJINI_ESHEET.frames} fps={RAJINI_ESHEET.fps} width={RAJINI_ESHEET.width} height={RAJINI_ESHEET.height} />
      <Composition id="PrabhasTest" component={PrabhasTest} durationInFrames={PRABHAS_TEST.seconds * PRABHAS_TEST.fps} fps={PRABHAS_TEST.fps} width={PRABHAS_TEST.width} height={PRABHAS_TEST.height} />
      <Composition id="LiftCoverV2" component={LiftCoverV2} durationInFrames={LIFT_COVER_V2.frames} fps={LIFT_COVER_V2.fps} width={LIFT_COVER_V2.width} height={LIFT_COVER_V2.height} />
      <Composition id="LiftCoverV2Wide" component={LiftCoverV2Wide} durationInFrames={LIFT_COVER_V2_WIDE.frames} fps={LIFT_COVER_V2_WIDE.fps} width={LIFT_COVER_V2_WIDE.width} height={LIFT_COVER_V2_WIDE.height} />
      <Composition id="LiftCover" component={LiftCover} durationInFrames={LIFT_COVER.frames} fps={LIFT_COVER.fps} width={LIFT_COVER.width} height={LIFT_COVER.height} />
      <Composition id="CycloneLooks" component={CycloneLooks} durationInFrames={CYCLONE_LOOKS.frames} fps={CYCLONE_LOOKS.fps} width={CYCLONE_LOOKS.width} height={CYCLONE_LOOKS.height} />
      <Composition id="CycloneFrames" component={CycloneFrames} durationInFrames={CYCLONE_FRAMES.frames} fps={CYCLONE_FRAMES.fps} width={CYCLONE_FRAMES.width} height={CYCLONE_FRAMES.height} />
      <Composition id="CycloneFilm" component={CycloneFilm} durationInFrames={CYCLONE_FILM.seconds * CYCLONE_FILM.fps} fps={CYCLONE_FILM.fps} width={CYCLONE_FILM.width} height={CYCLONE_FILM.height} />
      <Composition id="CycloneLab" component={CycloneLab} durationInFrames={CYCLONE_LAB.frames} fps={CYCLONE_LAB.fps} width={CYCLONE_LAB.width} height={CYCLONE_LAB.height} />
      <Composition id="CycloneFilm2" component={CycloneFilm2} durationInFrames={CYCLONE_FILM2.seconds * CYCLONE_FILM2.fps} fps={CYCLONE_FILM2.fps} width={CYCLONE_FILM2.width} height={CYCLONE_FILM2.height} />
      <Composition id="CycloneFilm2Preview" component={CycloneFilm2} durationInFrames={CYCLONE_FILM2.seconds * 15} fps={15} width={CYCLONE_FILM2.width} height={CYCLONE_FILM2.height} />
      <Composition id="CharSheet" component={CharSheet} durationInFrames={CHAR_SHEET.frames} fps={CHAR_SHEET.fps} width={CHAR_SHEET.width} height={CHAR_SHEET.height} />
      <Composition id="GlbSheet" component={GlbSheet} durationInFrames={GLB_SHEET.frames} fps={GLB_SHEET.fps} width={GLB_SHEET.width} height={GLB_SHEET.height} />
      <Composition id="LiftFilm" component={LiftFilm} durationInFrames={LIFT_FILM.seconds * LIFT_FILM.fps} fps={LIFT_FILM.fps} width={LIFT_FILM.width} height={LIFT_FILM.height} />
      <Composition id="PeopleTest" component={PeopleTest} durationInFrames={PEOPLE_TEST.frames} fps={PEOPLE_TEST.fps} width={PEOPLE_TEST.width} height={PEOPLE_TEST.height} />
      <Composition id="DaVinciFilm" component={DaVinciFilm} durationInFrames={DAVINCI.seconds * DAVINCI.fps} fps={DAVINCI.fps} width={DAVINCI.width} height={DAVINCI.height} />
      <Composition id="DaVinciShort" component={DaVinciShort} durationInFrames={DAVINCI_SHORT.seconds * DAVINCI_SHORT.fps} fps={DAVINCI_SHORT.fps} width={DAVINCI_SHORT.width} height={DAVINCI_SHORT.height} />
      <Composition id="DaVinciPreview" component={DaVinciFilm} durationInFrames={DAVINCI_PREVIEW.seconds * DAVINCI_PREVIEW.fps} fps={DAVINCI_PREVIEW.fps} width={DAVINCI_PREVIEW.width} height={DAVINCI_PREVIEW.height} />
      <Composition id="DaVinciPlate" component={DaVinciPlate} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="DaVinciQuick" component={DaVinciFilm} durationInFrames={DAVINCI.seconds * 8} fps={8} width={DAVINCI.width} height={DAVINCI.height} />
      <Composition id="DaVinciSheet" component={DaVinciSheet} durationInFrames={DAVINCI_SHEET.frames} fps={DAVINCI_SHEET.fps} width={DAVINCI_SHEET.width} height={DAVINCI_SHEET.height} />
      <Composition id="MoonFlow" component={MoonFlow} durationInFrames={FLOW_FILM.seconds * FLOW_FILM.fps} fps={FLOW_FILM.fps} width={FLOW_FILM.width} height={FLOW_FILM.height} />
      <Composition id="MoonCover" component={MoonCover} durationInFrames={1} fps={30} width={MOON_COVER.width} height={MOON_COVER.height} />
      <Composition id="MoonFlowOverlay" component={MoonFlow} defaultProps={{ overlay: true }} durationInFrames={FLOW_FILM.seconds * FLOW_FILM.fps} fps={FLOW_FILM.fps} width={FLOW_FILM.width} height={FLOW_FILM.height} />
      <Composition id="MoonMech" component={MoonMech} durationInFrames={MOON_MECH.frames} fps={MOON_MECH.fps} width={MOON_MECH.width} height={MOON_MECH.height} />
      <Composition id="MoonPlate" component={MoonPlate} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="FlowPlate-hy-start" component={FlowPlate} defaultProps={{ which: "hy-start" }} durationInFrames={MOON_PLATE.frames} fps={MOON_PLATE.fps} width={MOON_PLATE.width} height={MOON_PLATE.height} />
      <Composition id="FlowPlate-hy-end" component={FlowPlate} defaultProps={{ which: "hy-end" }} durationInFrames={MOON_PLATE.frames} fps={MOON_PLATE.fps} width={MOON_PLATE.width} height={MOON_PLATE.height} />
      <Composition id="FlowPlate-ka-start" component={FlowPlate} defaultProps={{ which: "ka-start" }} durationInFrames={MOON_PLATE.frames} fps={MOON_PLATE.fps} width={MOON_PLATE.width} height={MOON_PLATE.height} />
      <Composition id="FlowPlate-ka-end" component={FlowPlate} defaultProps={{ which: "ka-end" }} durationInFrames={MOON_PLATE.frames} fps={MOON_PLATE.fps} width={MOON_PLATE.width} height={MOON_PLATE.height} />
      <Composition id="MoonFilm" component={MoonFilm} durationInFrames={MOON_FILM.seconds * MOON_FILM.fps} fps={MOON_FILM.fps} width={MOON_FILM.width} height={MOON_FILM.height} />
      <Composition id="MoonFilmQuick" component={MoonFilm} durationInFrames={MOON_FILM.seconds * 10} fps={10} width={MOON_FILM.width} height={MOON_FILM.height} />
      <Composition id="MoonStory" component={MoonStory} durationInFrames={MOON_STORY.frames} fps={MOON_STORY.fps} width={MOON_STORY.width} height={MOON_STORY.height} />
      <Composition id="HumansAnimals" component={HumansAnimals} durationInFrames={HUMANS_ANIMALS.frames} fps={HUMANS_ANIMALS.fps} width={HUMANS_ANIMALS.width} height={HUMANS_ANIMALS.height} />
      <Composition id="HumansCoverPlates" component={HumansCoverPlates} durationInFrames={2} fps={30} width={HUMANS_COVER.width} height={HUMANS_COVER.height} />
      <Composition id="PolavaramFilmPreview" component={PolavaramFilm} durationInFrames={POL_FILM.seconds * 6} fps={6} width={1080} height={1920} />
      <Composition id="PolavaramFilm" component={PolavaramFilm} durationInFrames={POL_FILM.seconds * POL_FILM.fps} fps={POL_FILM.fps} width={1080} height={1920} />
      <Composition id="PolavaramFrames24" component={PolavaramFrames24} durationInFrames={POL_F24} fps={30} width={1080} height={1920} />
      <Composition id="PolavaramFrames" component={PolavaramFrames} durationInFrames={POL_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="PolavaramTest" component={PolavaramTest} durationInFrames={POL_TEST.frames} fps={POL_TEST.fps} width={1080} height={1920} />
      <Composition id="PolavaramDiversion10" component={PolavaramDiversion10} durationInFrames={POL_DIVERSION_10.frames} fps={POL_DIVERSION_10.fps} width={POL_DIVERSION_10.width} height={POL_DIVERSION_10.height} />
      <Composition id="PolavaramDiaphragm10" component={PolavaramDiaphragm10} durationInFrames={POL_DIAPHRAGM_10.frames} fps={POL_DIAPHRAGM_10.fps} width={POL_DIAPHRAGM_10.width} height={POL_DIAPHRAGM_10.height} />
      <Composition id="PowerFilm" component={PowerFilm} durationInFrames={POWER_FILM.seconds * POWER_FILM.fps} fps={POWER_FILM.fps} width={1080} height={1920} />
      <Composition id="PowerFilmCheck" component={PowerFilmCheck} durationInFrames={BEAT_COUNT} fps={POWER_FILM.fps} width={1080} height={1920} />
      <Composition id="PowerLook2" component={PowerLook2} durationInFrames={POWER_LOOK2.frames} fps={30} width={1080} height={1920} />
      <Composition id="PowerLook" component={PowerLook} durationInFrames={POWER_LOOK.frames} fps={30} width={1080} height={1920} />
      <Composition id="ElderTest" component={ElderTest} durationInFrames={ELDER_TEST.seconds * ELDER_TEST.fps} fps={ELDER_TEST.fps} width={1080} height={1920} />
      <Composition id="HumansCover" component={HumansCover} durationInFrames={1} fps={30} width={HUMANS_COVER.width} height={HUMANS_COVER.height} />
      <Composition id="HumansOneShot" component={HumansOneShot} durationInFrames={ONE_SHOT.seconds * ONE_SHOT.fps} fps={ONE_SHOT.fps} width={ONE_SHOT.width} height={ONE_SHOT.height} />
      <Composition id="HumansOneShotCheck" component={HumansOneShotCheck} durationInFrames={ONE_CHECK.length} fps={30} width={ONE_SHOT.width} height={ONE_SHOT.height} />
      <Composition id="HumansFilm" component={HumansFilm} durationInFrames={HUMANS_FILM.seconds * HUMANS_FILM.fps} fps={HUMANS_FILM.fps} width={HUMANS_FILM.width} height={HUMANS_FILM.height} />
      <Composition id="HumansFilmPreview" component={HumansFilm} durationInFrames={HUMANS_FILM.seconds * 8} fps={8} width={HUMANS_FILM.width} height={HUMANS_FILM.height} />
      <Composition id="HumansFilmCheck" component={HumansFilmCheck} durationInFrames={CHECK_T.length} fps={30} width={HUMANS_FILM.width} height={HUMANS_FILM.height} />
      <Composition id="HumansBoard" component={HumansBoard} durationInFrames={HUMANS_BOARD.frames} fps={HUMANS_BOARD.fps} width={HUMANS_BOARD.width} height={HUMANS_BOARD.height} />
      <Composition id="HumansTest" component={HumansTest} durationInFrames={HUMANS_TEST.frames} fps={HUMANS_TEST.fps} width={HUMANS_TEST.width} height={HUMANS_TEST.height} />
      <Composition id="MoonBoard" component={MoonBoard} durationInFrames={MOON_BOARD.frames} fps={MOON_BOARD.fps} width={MOON_BOARD.width} height={MOON_BOARD.height} />
      <Composition id="EarthHole3Board" component={EarthHole3Board} durationInFrames={EH3_BOARD.frames} fps={EH3_BOARD.fps} width={EH3_BOARD.width} height={EH3_BOARD.height} />
      <Composition id="EarthHoleLooks" component={EarthHoleLooks} durationInFrames={EH_LOOKS.frames} fps={EH_LOOKS.fps} width={EH_LOOKS.width} height={EH_LOOKS.height} />
      <Composition id="Lift3Looks" component={Lift3Looks} durationInFrames={LIFT3_LOOKS.frames} fps={LIFT3_LOOKS.fps} width={LIFT3_LOOKS.width} height={LIFT3_LOOKS.height} />
      <Composition id="LiftLooks" component={LiftLooks} durationInFrames={LIFT_LOOKS.frames} fps={LIFT_LOOKS.fps} width={LIFT_LOOKS.width} height={LIFT_LOOKS.height} />
      <Composition id="RajiniFilmsLooks" component={RajiniFilmsLooks} durationInFrames={RAJINI_FILMS_LOOKS.frames} fps={RAJINI_FILMS_LOOKS.fps} width={RAJINI_FILMS_LOOKS.width} height={RAJINI_FILMS_LOOKS.height} />
      <Composition id="RajiniFilms" component={RajiniFilms} durationInFrames={Math.round(RAJINI_FILMS.seconds * RAJINI_FILMS.fps)} fps={RAJINI_FILMS.fps} width={RAJINI_FILMS.width} height={RAJINI_FILMS.height} />
      <Composition id="MustangFlowCut" component={MustangFlowCut} durationInFrames={Math.round(FLOWCUT.seconds * FLOWCUT.fps)} fps={FLOWCUT.fps} width={FLOWCUT.width} height={FLOWCUT.height} />
      <Composition id="MustangBeatMe" component={MustangBeatMe} durationInFrames={Math.round(BEATME.seconds * BEATME.fps)} fps={BEATME.fps} width={BEATME.width} height={BEATME.height} />
      <Composition id="MustangBeatIt" component={MustangBeatIt} durationInFrames={Math.round(MUSTANG.seconds * MUSTANG.fps)} fps={MUSTANG.fps} width={MUSTANG.width} height={MUSTANG.height} />
      <Composition id="MustangWorldFrames" component={MustangWorldFrames} durationInFrames={3} fps={30} width={1920} height={1080} />
      <Composition id="MustangRealFrames" component={MustangRealFrames} durationInFrames={3} fps={30} width={1920} height={1080} />
      <Composition id="MustangFrames" component={MustangFrames} durationInFrames={3} fps={30} width={1920} height={1080} />
      <Composition id="LogoCheck" component={LogoCheck} durationInFrames={30} fps={30} width={1920} height={1080} />
      <Composition id="LogoInverse" component={LogoInverse} durationInFrames={1} fps={30} width={LOGO_INV.size} height={LOGO_INV.size} />
      <Composition id="ClaudeSonnetDemo" component={ClaudeSonnetDemo} durationInFrames={toFrames(SONNET_DEMO.units, SONNET_DEMO.fps)} fps={SONNET_DEMO.fps} width={SONNET_DEMO.width} height={SONNET_DEMO.height} />
      <Composition id="SonnetDemoFrames" component={SonnetDemoFrames} durationInFrames={90} fps={30} width={1920} height={1080} />
      <Composition id="ClaudeDemo30" component={ClaudeDemo} durationInFrames={Math.round(DEMO.seconds * DEMO.fps)} fps={DEMO.fps} width={DEMO.width} height={DEMO.height} />
      <Composition id="ClaudeSonnet30" component={ClaudeSonnet30} durationInFrames={toFrames(CLAUDE30.units, CLAUDE30.fps)} fps={CLAUDE30.fps} width={CLAUDE30.width} height={CLAUDE30.height} />
      <Composition id="ClaudeSonnet28" component={ClaudeSonnetShort} durationInFrames={Math.round(SHORT.seconds * SHORT.fps)} fps={SHORT.fps} width={SHORT.width} height={SHORT.height} />
      <Composition id="SonnetStyle" component={SonnetStyle} durationInFrames={90} fps={30} width={1920} height={1080} />
      <Composition id="ClaudeSonnet" component={ClaudeSonnet} durationInFrames={Math.round(SONNET.seconds * SONNET.fps)} fps={SONNET.fps} width={SONNET.width} height={SONNET.height} />
      <Composition id="GeminiArgon" component={GeminiArgon} durationInFrames={Math.round(ARGON.seconds * ARGON.fps)} fps={ARGON.fps} width={ARGON.width} height={ARGON.height} />
      <Composition id="ApplePayIndia" component={ApplePayIndia} durationInFrames={Math.round(APPLE_PAY.seconds * APPLE_PAY.fps)} fps={APPLE_PAY.fps} width={APPLE_PAY.width} height={APPLE_PAY.height} />
      <Composition id="ApplePayProof" component={ApplePayProof} durationInFrames={1} fps={60} width={1920} height={1080} />
      <Composition id="ApplePayStyle" component={ApplePayStyle} durationInFrames={3} fps={60} width={1920} height={1080} />
      <Composition id="ApplePayDots" component={DotsProto} durationInFrames={8 * 60} fps={60} width={1920} height={1080} />
      <Composition id="ApplePlaces" component={PlacesProof} durationInFrames={7} fps={60} width={1920} height={1080} />
      <Composition id="PineCooked" component={PineCooked} durationInFrames={Math.round(PINE_COOKED.seconds * PINE_COOKED.fps)} fps={PINE_COOKED.fps} width={PINE_COOKED.width} height={PINE_COOKED.height} />
      <Composition id="GuavaCooked60" component={Cooked} durationInFrames={Math.round(COOKED.seconds * COOKED.fps)} fps={COOKED.fps} width={COOKED.width} height={COOKED.height} />
      <Composition id="SarvamLive60" component={SarvamLive} durationInFrames={SL_SEC * SL_FPS} fps={SL_FPS} width={SL_W} height={SL_H} />
      <Composition
        id="CluesoMCP45"
        component={CluesoMcp45}
        durationInFrames={toFrames(TOTAL_UNITS, FPS)}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition id="CluesoLaunch47" component={CluesoLaunch} durationInFrames={toFrames(CLUESO_UNITS, FPS)} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="PineLaunch46" component={PineLaunch} durationInFrames={toFrames(LAUNCH_UNITS, FPS)} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="PinePro25" component={PinePro} durationInFrames={toFrames(PINE_UNITS, FPS)} fps={FPS} width={WIDTH} height={HEIGHT} />
    </>
  );
};
