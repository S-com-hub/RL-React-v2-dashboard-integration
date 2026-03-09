import React, { forwardRef, useState } from 'react'
import { Box, Typography } from '@mui/material';
import { Col, Row } from 'react-bootstrap';
import {  useNavigate } from 'react-router-dom';
import Button from "@mui/material/Button";

interface MarketingMateriaProps {
  title: string,
  marketingMaterial: any[],
  mmWorkflow: any,
  is_flyer_enabled?: boolean,
  has_branded_photos?: boolean,
  from_admin?: boolean,
  has_photos_available?: boolean,
  is_website_enabled?: boolean

}

const MarketingMateria = forwardRef<HTMLDivElement, MarketingMateriaProps>(({
  title,
  marketingMaterial,
  mmWorkflow,
  is_flyer_enabled = false,
  has_branded_photos = false,
  from_admin = false,
  has_photos_available,
  is_website_enabled=false
}, ref) => {
  const [value, setValue] = React.useState('1');
  const [mmWorkflowStep, setMMWorkflowStep] = useState('');
  const [mmWorkflowStepWorkflow, setMMWorkflowStepWorkflow] = useState('');
  const [mmShow, setMmShow] = useState(false);

  React.useEffect(() => {
    if (mmWorkflow?.listingWorkflowStep[mmWorkflow?.listingWorkflowStep?.length - 1]?.workflowStep.length > 0 || is_flyer_enabled || has_branded_photos) {
      setMmShow(true)
    }
    setMMWorkflowStep(mmWorkflow?.listingWorkflowStep[mmWorkflow?.listingWorkflowStep?.length - 1]?.workflowStep[0]?.description)
    setMMWorkflowStepWorkflow(mmWorkflow?.listingWorkflowStep[mmWorkflow?.listingWorkflowStep?.length - 1]?.workflowStep[0]?.workflow?.description)
  }, [mmWorkflow]);

  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };
  const navigate = useNavigate();

  const groupedData = marketingMaterial.reduce((acc, data) => {
    if (data?.branded_url) {
      acc['branded_virtual_tour'] = data.branded_url;
    }
    if (data?.unbranded_url) {
      acc['unbranded_virtual_tour'] = data.unbranded_url;
    }
    if (data?.website) {
      acc['website'] = data.website;
    }

    return acc;
  }, {});


  const viewFlyer = () => {
    if (from_admin) {
      navigate('/admin/listings/flyer-preview');
    } else {
      navigate('/flyer-preview');
    }
  }

  const viewBrandedPhoto = () => {
    if (from_admin) {
      navigate('/admin/listings/branded-photo-preview');
    } else {
      navigate('/branded-photo-preview');
    }
  }

  return mmShow && (
    <div className="accordion mb-3 rocket-ListAccordion add-extra-class" id="accordionExample" ref={ref}>
      <h2 className="accordion-header" id="headingOne">
        <button className="accordion-button btn btn-sm " type="button" style={{ backgroundColor: '#e8f5ff' }}>
          <span>
            {title}
          </span>

        </button>
      </h2>
      <div className="accordion-item">

        <div className="accordion-collapse" aria-labelledby="headingOne" data-bs-parent="#accordionExample">
          <div className="accordion-body ">
            <Row>
              <Col md={12} className={'text-center'}>
                {is_flyer_enabled && (
                  <Button variant="contained" size="large" onClick={viewFlyer} sx={{ m: .5 }}>View Flyer</Button>
                )}
                {has_branded_photos && (
                  <Button variant={'contained'} size={'large'} onClick={viewBrandedPhoto} sx={{ m: .5 }}>View Branded
                    Photos</Button>
                )}
              </Col>
              <Col md='12'>
                <Box className="marketingdetails borderline">
                  {/*{mmWorkflowStep && mmWorkflowStepWorkflow && (*/}
                  {/*  <Typography sx={{fontSize:'18px' }}>MM Status : <span style={{color :'#1474be'}}>{mmWorkflowStep+'  '+mmWorkflowStepWorkflow}</span></Typography>*/}
                  {/*)}*/}

                  {/* {groupedData['website'] && (
                                        <Typography>
                                            Single Property Website: <a href={groupedData['website']} target="_blank" rel="noopener noreferrer">{groupedData['website']}</a>
                                        </Typography>
                                    )}
                                    {groupedData['branded_virtual_tour'] && (
                                        <Typography>
                                            Virtual Tour: <a href={groupedData['branded_virtual_tour']} target="_blank" rel="noopener noreferrer">{groupedData['branded_virtual_tour']}</a>
                                        </Typography>
                                    )}
                                    {groupedData['unbranded_virtual_tour'] && (
                                        <Typography>
                                            MLS Compliant Virtual Tour: <a href={groupedData['unbranded_virtual_tour']} target="_blank" rel="noopener noreferrer">{groupedData['unbranded_virtual_tour']}</a>
                                        </Typography>
                                    )}
                                    {groupedData['property_flyer'] && (
                                        <Typography>
                                            Property Flyer Link: <a href={groupedData['property_flyer']} target="_blank" rel="noopener noreferrer">{groupedData['property_flyer']}</a>
                                        </Typography>
                                    )}
                                    {groupedData['door_hanger'] && (
                                        <Typography>
                                            Door Hanger Link: <a href={groupedData['door_hanger']} target="_blank" rel="noopener noreferrer">{groupedData['door_hanger']}</a>
                                        </Typography>
                                    )} */}
                  {groupedData['website'] && has_photos_available && is_website_enabled && (
                    <Typography>
                      Single Property Website: <a href={groupedData['website']} target="_blank"
                        rel="noopener noreferrer">{groupedData['website']}</a>
                    </Typography>
                  )}
                  {groupedData['branded_virtual_tour'] && has_photos_available && (
                    <Typography>
                      Virtual Tour: <a href={groupedData['branded_virtual_tour']} target="_blank"
                        rel="noopener noreferrer">{groupedData['branded_virtual_tour']}</a>
                    </Typography>
                  )}
                  {groupedData['unbranded_virtual_tour'] && has_photos_available && (
                    <Typography>
                      MLS Compliant Virtual Tour: <a href={groupedData['unbranded_virtual_tour']} target="_blank"
                        rel="noopener noreferrer">{groupedData['unbranded_virtual_tour']}</a>
                    </Typography>
                  )}
                </Box>
              </Col>
              {/* <Col md='6'>
                                <Box sx={{ width: '100%', typography: 'body1' }}>
                                    <TabContext value={value}>
                                        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                                            <TabList onChange={handleChange} aria-label="lab API tabs example">
                                                <Tab label="Branded Photos" value="1" />
                                                <Tab label="Flyer" value="2" />
                                            </TabList>
                                        </Box>
                                        <TabPanel value="1" className='ordertable'>
                                            <span className="marketingdetailsThumbnail"><img src="https://images.pexels.com/photos/271816/pexels-photo-271816.jpeg?auto=compress&cs=tinysrgb&w=600" />
                                            </span>


                                        </TabPanel>
                                        <TabPanel value="2" className='ordertable'>
                                            <span className="marketingdetailsThumbnail"><img src="https://images.pexels.com/photos/271816/pexels-photo-271816.jpeg?auto=compress&cs=tinysrgb&w=600" /></span>
                                        </TabPanel>
                                    </TabContext>
                                </Box>

                            </Col> */}
            </Row>
          </div>
        </div>
      </div>
    </div>
  )
}
)
MarketingMateria.defaultProps = {
  title: '',
  marketingMaterial: [],
};

export default MarketingMateria;

