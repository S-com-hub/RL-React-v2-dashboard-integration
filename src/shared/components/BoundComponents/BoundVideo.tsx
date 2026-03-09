"use client";
import React from 'react';
import BoundComponentProps from "./BoundComponentProps";
import { defaultComponentBindingNames } from '@listerassister/rl-design-library';
import { Player, ControlBar, BigPlayButton } from "video-react";

interface BoundVideoProps extends BoundComponentProps {
  other?: string;
  binding?: string;
  builderState?: any;
  builderBlock?: any;
}

const BoundVideo: React.FC<BoundVideoProps> = (
    props
) => {
  const componentBindings = props.builderState?.state?.componentBindings || {};
  const bindingName = props.binding || defaultComponentBindingNames.video;
  const templateBindings = props.builderState?.state?.templateBindings || {};
  const imageUrl = componentBindings[bindingName]?.value || "";
  const visible : boolean = componentBindings[bindingName]?.props?.visible || true;
  return (
    <>
        { visible && <Player autoPlay={true} src={ imageUrl } className="my-video">
                <BigPlayButton position="center" />
                <ControlBar autoHide={false} className="my-class rl-video-tool" />
            </Player>
        }
    </>
  );
};

export default BoundVideo;
