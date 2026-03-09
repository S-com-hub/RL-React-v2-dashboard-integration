import * as React from "react";
import { ChevronDoubleLeft, ChevronDoubleRight } from "react-bootstrap-icons";

import { Player, ControlBar, BigPlayButton } from "video-react";
import CustomButton from "../Button/CustomButton";

interface VideoReactProps {
  track?: any;
  tracks?: any;
  track_id?: any;

}

const VideoReact: React.FunctionComponent<VideoReactProps> = ({
  track,
  tracks,
  track_id,

}) => {
  const [src, setSrc] = React.useState<string>(track);
  const [currentTrack, setCurrentTrack] = React.useState<number>(0);
  const [playlist, setPlaylist] = React.useState<any[]>(tracks);

  React.useEffect(() => {
    const index = tracks && tracks.findIndex((track) => track.id === track_id);
    setCurrentTrack(index);
    setSrc(track);
    setPlaylist(tracks);
  }, [track_id]);

  React.useEffect(() => {
    setPlaylist(tracks);
  }, [tracks]);

  const handleBack = () => {
    if (currentTrack === 0) {
      setCurrentTrack(playlist.length - 1);
      setSrc(playlist[playlist.length - 1].url);
    } else {
      setCurrentTrack(currentTrack - 1);
      setSrc(playlist[currentTrack - 1].url);
    }
  };

  const handleNext = () => {
    if (currentTrack === playlist.length - 1) {
      setCurrentTrack(0);
      setSrc(playlist[0].url);
    } else {
      setCurrentTrack(currentTrack + 1);
      setSrc(playlist[currentTrack + 1].url);
    }
  };
  return (
    <>
      <Player autoPlay={true} src={src}>
        <BigPlayButton position="center" />
        <ControlBar autoHide={false} className="my-class rl-video-tool">
          <CustomButton icon={<ChevronDoubleLeft />} onClick={handleBack} />

          <CustomButton icon={<ChevronDoubleRight />} onClick={handleNext} />
        </ControlBar>
      </Player>
    </>
  );
};

export default VideoReact;
