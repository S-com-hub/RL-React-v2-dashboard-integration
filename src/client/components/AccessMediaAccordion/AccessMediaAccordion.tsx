import React, { forwardRef, useState } from 'react'
import CustomSpinner from '../../../shared/components/Loader/Loader'
import { CustomModal } from '../../../shared/components/Modal/CustomModal';
import { Button, Carousel, Col, Form, Modal, Row } from 'react-bootstrap';
import OrderService from '../../../api/order.service';
import { toast } from 'react-toastify';
import { toTitleCase } from '../../../utils/TitleCase';
import { Badge } from '@mui/material';
import { useParams } from 'react-router-dom';
import {bool} from "yup";
const { REACT_APP_AWS_IMAGE_URL_KEY } = process.env;
interface AccessMediaAccordion {
    title: string;
    data: any;
    isCollapsed: any;
    toggleCollapse: any;
    listing: any;
    propertyClass: string;
    allow_hi_res: boolean;

}
const AccessMediaAccordion = forwardRef<HTMLDivElement, AccessMediaAccordion>(({ title, data, isCollapsed, toggleCollapse, listing, propertyClass, allow_hi_res }, ref) => {
    const { id } = useParams();
    const [loading, setLoading] = React.useState(false);
    const [selectAll, setSelectAll] = useState(false);
    const [checkedImages, setCheckedImages] = useState([]);
    const [showCarousel, setShowCarousel] = React.useState(false);
    const handleCloseModal = () => {
        setShowCarousel(false);
    };

    const [index, setIndex] = React.useState(0);
    const handleSelect = (selectedIndex: any) => {
        setIndex(selectedIndex);
    }

    const handleSelectAll = (() => {
        const isChecked = !selectAll;
        setSelectAll(isChecked);
        const newCheckedImages = isChecked ? data.map((image) =>{return {id:image.id,filename:image?.filename,original_filename:image.original_filename}}) : [];
        setCheckedImages(newCheckedImages);
    });

    const handleImageCheck = ((imageId: number, filename: string,original_filename:string, isChecked: boolean) => {
        let newCheckedImages: any[];
        if (isChecked) {
            newCheckedImages = [...checkedImages, { id: imageId, filename: filename,original_filename:original_filename }];
        } else {
            newCheckedImages = checkedImages.filter((image) => image.id !== imageId);
        }
        setCheckedImages(newCheckedImages);
        setSelectAll(newCheckedImages.length === data.length);

    });

    const handleImageClick = (index: React.SetStateAction<number>) => {
        setShowCarousel(true);
        setIndex(index);
    };

    const commonImageSaveFunc = async (response) => {
        try {
            const blob = new Blob([response.data], { type: 'application/octet-stream' });
            const currentDate = new Date();
            const dateString = currentDate
                .toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' })
                .replace(/\//g, '-');
            const timeString = currentDate
                .toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
                .replace(/:/g, '');
            const timestamp = `${dateString}_${timeString}`;
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `images_${timestamp}_${listing?.address}_${listing?.city}.zip`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            toast.error("Error saving the image file.");
            console.error(error);
        };
    }

    const handleDownload = (async () => {
        try {
            setLoading(true);
            if (checkedImages.length === 0) {
                toast.warning(toTitleCase("Please select at least one image to download"));
                return setLoading(false);
            }
            const imageUrls = checkedImages.map(image => {
                return {url:`${REACT_APP_AWS_IMAGE_URL_KEY}${image.filename.substring(2)}`,originalName:image?.original_filename};
            });
            const response = await OrderService.getPhotosZip(imageUrls);
            await commonImageSaveFunc(response)
            setCheckedImages([])
            setSelectAll(false)
            
        } catch (error) {
            if (error.response && error.response.status === 404) {
                const message = error.response.data.message || "We currently do not have images on file for this listing.";
                toast.warning(message);
            } else {
                toast.error("Error downloading images. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    });

    const downloadMlsAndHigh = async (keyName: string) => {
        setLoading(true);
        try {
            const response = await OrderService.getMlsReadyAndHighResolutionImages(id, propertyClass, keyName);
            if (response.type === 'message') {
                toast.warning(toTitleCase(response.content));
                setLoading(false)
            }else {
                await commonImageSaveFunc(response.content);
            }
            
        } catch (error) {
            if (error.response && error.response.status === 500) {
                const message = error.response.data.message || "We currently do not have images on file for this listing.";
                toast.warning(message);
            } else {
                toast.error("Error downloading images. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="accordion mb-3 rocket-ListAccordion" id="accordionExample" ref={ref}>
            <div className="accordion-item">
                <h2 className="accordion-header" id="headingOne">
                    <button className="accordion-button btn btn-sm " type="button" onClick={toggleCollapse} aria-expanded={!isCollapsed} style={{ backgroundColor: '#e8f5ff' }}>
                        <Badge badgeContent={data.length} color="primary">
                            {title}
                        </Badge>
                    </button>
                </h2>
                <div className={`accordion-collapse ${isCollapsed ? 'collapse' : 'show'}`} aria-labelledby="headingOne" data-bs-parent="#accordionExample">
                    <div className="accordion-body">
                        <div>

                            {/* {loading && <CustomSpinner />} */}
                            <div>
                                <Row className="justify-content-end">
                                    {data.length > 0 && (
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
                                           {(selectAll || checkedImages.length>0) && <Col xs="auto">
                                                <Button
                                                    variant="primary"
                                                    className="rl-Download-Button"
                                                    onClick={handleDownload}
                                                    disabled={loading}
                                                >
                                                    Download
                                                </Button>
                                            </Col>}
                                            <Col xs="auto">
                                                <Button
                                                    variant="primary"
                                                    className="rl-Download-Button"
                                                    onClick={() => { downloadMlsAndHigh('mlsDownload') }}
                                                    disabled={loading}
                                                >
                                                    Download All MLS Ready
                                                </Button>
                                            </Col>
                                            { (listing.is_hires || allow_hi_res) && (
                                               <Col xs="auto">
                                               <Button
                                               variant="primary"
                                               className="rl-Download-Button"
                                               onClick={() => { downloadMlsAndHigh('highResolution') }}
                                               disabled={loading}
                                                >
                                                    Download All High Resolution
                                                </Button>
                                                </Col>
                                            )}

                                        </>
                                    )}
                                </Row>
                                <Row >

                                    {data.length > 0 ?
                                        (data.map((
                                            image: {
                                                standard_resolution?: string | undefined;
                                                original_filename: string  | null;
                                                id: React.Key | any; filename: string;
                                            }, index: any) => (
                                            <Col key={image.id} xs={12} sm={6} md={4} lg={2} className='rocket-list-Outer'>
                                                <div className={`rl-image-container ${loading ? 'disable-pointer-events' : ' '}`}>
                                                    <img src={`${REACT_APP_AWS_IMAGE_URL_KEY}${image.standard_resolution || image.filename}`}
                                                        className="rl-image"
                                                        onClick={() => handleImageClick(index)}
                                                    />
                                                    {image?.original_filename ?
                                                    (<div className="rl-filename">{image?.original_filename}</div>) : ""
                                                    }
                                                    <div className="rl-checkbox-container">
                                                        <Form.Check type="checkbox"
                                                            id={`checkbox-${image.id}`}
                                                            className="rl-checkbox"
                                                            checked={checkedImages.some(checkedImage => checkedImage.id === image.id)}
                                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleImageCheck(image.id, image.filename,image?.original_filename, e.target.checked)}

                                                        />
                                                    </div>
                                                </div>
                                              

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
                                        {data.map((image: { filename: any; }, imageIndex: React.Key) => (
                                            <Carousel.Item key={imageIndex}>
                                                <img
                                                    className="overlay-dark d-block w-100"
                                                    src={`${REACT_APP_AWS_IMAGE_URL_KEY}${image.filename}`}
                                                />
                                            </Carousel.Item>
                                        ))}
                                    </Carousel>

                                </Modal.Body>
                            </CustomModal>


                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
)
AccessMediaAccordion.defaultProps = {
    title: '',
    data: [],
    isCollapsed: '',
    toggleCollapse: ''
};

export default AccessMediaAccordion;

