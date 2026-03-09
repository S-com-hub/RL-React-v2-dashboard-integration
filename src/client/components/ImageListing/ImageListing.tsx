import React from 'react'
import { Button, Carousel, Col, Form, Modal, Row } from 'react-bootstrap'
import CustomSpinner from '../../../shared/components/Loader/Loader'
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
export default function ImageListing({
    images,
    handleSelectAll,
    handleDownload,
    loading,
    selectAll,
    checkedImages,
    handleImageCheck,
    awsUrl,

}) {
   

    const [showCarousel, setShowCarousel] = React.useState(false);
    const handleCloseModal = () => {
        setShowCarousel(false);
    };
    const [index, setIndex] = React.useState(0);
    const handleSelect = (selectedIndex: any) => {
        setIndex(selectedIndex);
    }
    const handleImageClick = (index: React.SetStateAction<number>) => {
        setShowCarousel(true);
        setIndex(index);
    };

    return (
        <div>

            {loading && <CustomSpinner />}
            <div>
                <Row className="justify-content-end">
                    {images.length > 0 && (
                        <>
                            <Col xs="auto" className="ml-auto pr-7">
                                <Button
                                    variant="primary"
                                    className="rl-select-allButton"
                                    onClick={handleSelectAll}
                                    disabled={loading}
                                >
                                    {selectAll ? 'Deselect All' : 'Select All'}
                                </Button>
                            </Col>
                            <Col xs="auto">
                                <Button
                                    variant="primary"
                                    className="rl-Download-Button"
                                    onClick={handleDownload}
                                    disabled={loading}
                                >
                                    Download
                                </Button>
                            </Col>
                        </>
                    )}
                </Row>
                <Row >

                    {images.length > 0 ?

                        (images.map((
                            image: { photo: { original_filename: string } | null;
                            id: React.Key; filename: string;
                        }, index: any) => (
                            <Col key={image.id} xs={12} sm={6} md={4} lg={3}>

                                <div className={`rl-image-container ${loading ? 'disable-pointer-events' : ' '}`}>
                                    <img src={`${awsUrl}${image.filename}`}
                                        className="rl-image"
                                        onClick={() => handleImageClick(index)}
                                    />

                                    <div className="rl-checkbox-container">
                                        <Form.Check type="checkbox"
                                            id={`checkbox-${image.id}`}
                                            className="rl-checkbox"
                                            checked={checkedImages.some(checkedImage => checkedImage.id === image.id)}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleImageCheck(image.id, image.filename, e.target.checked)}

                                        />
                                    </div>
                                </div>
                                     {image.photo?.original_filename  ? 
                                (<div className="rl-filename">{image.photo.original_filename}</div>):""
                                     }

                            </Col>
                        ))) :
                        (
                            <div className="rl-IMG-not-found">
                                No Photos Uploaded
                            </div>

                        )}
                </Row>
            </div>




            <CustomModal
                showConfirmCallToAction={true}
                show={showCarousel}
                close={handleCloseModal}
                footer={false}
                header={true}
                size="xl"
                className="rl-custom-modal custom-xl-modal"

            >

                <Modal.Body >
                    <Carousel
                        className="rl-most-popular-addon-section"
                        activeIndex={index}
                        onSelect={handleSelect}
                    >
                        {images.map((image: { filename: any; }, imageIndex: React.Key) => (
                            <Carousel.Item key={imageIndex}>
                                <img
                                    className="overlay-dark d-block w-100"
                                    src={`${awsUrl}${image.filename}`}
                                />
                            </Carousel.Item>
                        ))}
                    </Carousel>

                </Modal.Body>
            </CustomModal>


        </div>
    )
}
