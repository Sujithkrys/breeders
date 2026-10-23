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
      <Composition id="LiftCover" component={LiftCover} durationInFrames={LIFT_COVER.frames} fps={LIFT_COVER.fps} width={LIFT_COVER.width} height={LIFT_COVER.height} />
      <Composition id="LiftFilm" component={LiftFilm} durationInFrames={LIFT_FILM.seconds * LIFT_FILM.fps} fps={LIFT_FILM.fps} width={LIFT_FILM.width} height={LIFT_FILM.height} />
      <Composition id="PeopleTest" component={PeopleTest} durationInFrames={PEOPLE_TEST.frames} fps={PEOPLE_TEST.fps} width={PEOPLE_TEST.width} height={PEOPLE_TEST.height} />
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
