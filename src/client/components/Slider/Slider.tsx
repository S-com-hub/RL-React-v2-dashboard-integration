import React, { useState } from "react";
import Dots from "./components/Dots/Dots";
import NextButton from "./components/NextButton/NextButton";
import PrevButton from "./components/PrevButton/PrevButton";

type Props = {
  slides: any[];
  children: (props: any) => JSX.Element;
  visibleItemsNumber?: number;
};

const Slider = React.memo<Props>(
  ({ slides, children, visibleItemsNumber = 2 }) => {
    const [start, setStart] = useState(0);

    const isControlsVisible = slides && slides.length > visibleItemsNumber;

    const visibleItems = isControlsVisible
      ? slides
          .concat(slides.slice(0, visibleItemsNumber))
          .slice(start, start + visibleItemsNumber)
      : slides;

    const onNextClick = () => {
      setStart(start + 1 >= slides.length ? 0 : start + 1);
    };

    const onPrevClick = () => {
      setStart(start - 1 >= 0 ? start - 1 : slides.length - 1);
    };

    return (
      <div className="slider">
        <div className="slides">
          {isControlsVisible && (
            <PrevButton onClick={onPrevClick} className="navButtons" />
          )}

          <ul className="list">
            {visibleItems &&
              visibleItems.map((slide: any) =>
                children ? children(slide) : null
              )}
          </ul>

          {isControlsVisible && (
            <NextButton onClick={onNextClick} className="navButtons" />
          )}
        </div>

        {isControlsVisible && (
          <div className="dotsControls">
            <Dots
              items={slides.length}
              active={start}
              onClick={(active: number) => setStart(active)}
            />
          </div>
        )}
      </div>
    );
  }
);

export default Slider;
