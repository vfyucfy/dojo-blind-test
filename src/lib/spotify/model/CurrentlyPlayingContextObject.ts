import { DeviceObject } from "./DeviceObject";
import { ContextObject } from "./ContextObject";
import { TrackObject } from "./TrackObject";
import { EpisodeObject } from "./EpisodeObject";
import { DisallowsObject } from "./DisallowsObject";

export type CurrentlyPlayingContextObject = {
  device?: DeviceObject;
  repeat_state?: string;
  shuffle_state?: boolean;
  context?: ContextObject;
  timestamp?: integer;
  progress_ms?: integer;
  is_playing?: boolean;
  item?: (TrackObject | EpisodeObject);
  currently_playing_type?: string;
  actions?: DisallowsObject;
};
