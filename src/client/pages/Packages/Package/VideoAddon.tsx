import React, { Dispatch } from "react";
import { Row, Col, Figure } from "react-bootstrap";
import { Pause, PlayFill } from "react-bootstrap-icons";

interface VideoAddonProps {
  addOnData: any;
  playingTrack: any;
}

const VideoAddon: React.FunctionComponent<VideoAddonProps> = ({
  addOnData,
  playingTrack,
}) => {


  const trackSelectHandler = (video: any, addonName: string) => {
    console.log(video);
    const customEvent = new CustomEvent("trackSelected", {
      detail: { video: video, addonName: addonName },
    });
    window.dispatchEvent(customEvent);
  };
  const trackPauseHandler = (video: any) => {
    console.log(video);
    const customEvent = new CustomEvent("trackPaused", {
      detail: { video: video },
    });
    window.dispatchEvent(customEvent);
  };




  return (
    <>
      <Row>
        {addOnData.product_videos &&
          addOnData.product_videos.length > 0 &&
          addOnData.product_videos.map((video, index: number) => {
            let titlePrefix: string = "";

            switch (+video.duration) {
              case 120:
                titlePrefix = "2 Minutes Horizontal Youtube";
                break;
              case 30:
                titlePrefix = "30 Second Vertical Reel";
                break;
              default:
                titlePrefix = ""; // Assign a default value here
                break;
            }
            return (
              <Col md={6} key={index} className="rl-walkthrough-video">
                <div className="rl-video-premium">
                  <div className="rl-video-thumbnail">
                    {/* <Figure> */}
                    <Figure.Image
                      width={180}
                      height={180}
                      src={video.thumbnail_url}
                      fluid
                    />
                    {video && video.id === playingTrack && playingTrack ? (
                      <div className="rl-video-icon">
                        <Pause onClick={() => trackPauseHandler(video)} />
                      </div>
                    ) : (
                      <div className="rl-video-icon">
                        <PlayFill
                          onClick={() =>
                            trackSelectHandler(
                              video,
                              addOnData?.parent_product?.name
                            )
                          }
                        />
                      </div>
                    )}
                  </div>
                </div>
              </Col>
            );
          })}
      </Row>
    </>
  );
};

export default VideoAddon;
