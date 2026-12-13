import type { SceneDef, SceneId } from "../types";
import { teaStall } from "./teaStall";
import { courtyard } from "./courtyard";
import { ghat } from "./ghat";
import { bazaar } from "./bazaar";
import { flat } from "./flat";
import { rainyHome } from "./rainyHome";
import { street } from "./street";
import { lane } from "./lane";
import { village, villageNight, laneNight, station, stationNight, thana, hotel, hotelEmpty } from "./story";

export const SCENES: Record<SceneId, SceneDef> = {
  "tea-stall": teaStall,
  courtyard,
  ghat,
  bazaar,
  flat,
  "rainy-home": rainyHome,
  street,
  lane,
  village,
  "village-night": villageNight,
  "lane-night": laneNight,
  station,
  "station-night": stationNight,
  thana,
  hotel,
  "hotel-empty": hotelEmpty,
};

export const SCENE_LIST: SceneDef[] = Object.values(SCENES);
