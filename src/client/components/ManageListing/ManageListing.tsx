import React, { Dispatch, useEffect, useRef, useState } from 'react';
import OrderService from '../../../api/order.service';
import AccessMediaAccordion from '../AccessMediaAccordion/AccessMediaAccordion';
import { styled } from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { Badge, TextareaAutosize } from '@mui/material';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import ListingDetail from '../ListingDetail/ListingDetail';
import Appointments from '../ListingDetail/Appointments';
import OrderInfo from '../ListingDetail/OrderInfo';
import MarketingMateria from '../ListingDetail/MarketingMateria';
import MLS from '../ListingDetail/MLS';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../redux/store';
import { getProductList } from '../../../redux/product/product.actions';
import { FilterModel } from '../../../shared/model/FilterModel';
import { PaginationModel } from '../../../shared/model/Pagination';
import { marketDetails } from '../../../constants/Consts';
import { Col, Container, Row } from 'react-bootstrap';
import { toTitleCase } from '../../../utils/TitleCase';
import { getLockboxList, getRiderList, getSignList } from '../../../redux/inst/inst.actions';

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: theme.palette.common.white,
    color: theme.palette.common.black,
    fontSize: 18,
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 14,
  },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  '&:nth-of-type(odd)': {
    backgroundColor: theme.palette.action.hover,
  },
  '&:last-child td, &:last-child th': {
    border: 0,
  },
}));


export default function ManageListing({from = ""}) {
  const fromAdmin = from == "admin";
  const { REACT_APP_AWS_IMAGE_URL_KEY } = process.env;
  const customerDetailPage = useSelector(
    (state: RootState) => state.order.CustomerDetailList
  );
  const appointmentDetailList = useSelector(
    (state: RootState) => state.order.AppointmentDetailList
  );
  const { id } = useParams();

  const [isPropertyCollapsed, setIsPropertyCollapsed] = useState(true);
  const [isBrandedCollapsed, setIsBrandedCollapsed] = useState(true);
  const [isReshootCollapsed, setIsReshootCollapsed] = useState(true);
  const [isStagingCollapsed, setIsStagingCollapsed] = useState(true);
  const [isTwilightCollapsed, setIsTwilightCollapsed] = useState(true);
  const [isFloorPlanCollapsed, setIsFloorPlanCollapsed] = useState(true);
  const [isInstallationCollapsed, setIsInstallationCollapsed] = useState(true);
  const [isRemovalCollapsed, setIsRemovalCollapsed] = useState(true);
  const [isVideosCollapsed, setIsVideosCollapsed] = useState(true);
  const [mlsWorkflow, setmlsWorkflow] = useState<any>(null);
  const [mmWorkflow, setmmWorkflow] = useState<any>(null);
  const [hasBackgroundImage, sethasBackgroundImage] = useState(false);
  const [mmShow, setMmShow] = useState(false);
  const [mlsShow, setMlsShow] = useState(false);
  const [dataFetched, setDataFetched] = useState<boolean>(false);
  const [sendMessage, setSendMessage] = useState<boolean>(false);
  const [message, setMessage] = useState('');

  const dispatch: Dispatch<any> = useDispatch();


  if (!fromAdmin) {
    React.useEffect(() => {
      //dispatch(getRentalRiderList());
      dispatch(getSignList());
      dispatch(getRiderList());
      dispatch(getLockboxList());
    }, []);

    useEffect(() => {
      const paginationDetails: PaginationModel = {
        page: 1,
        limit: 100,
      };
      const filterModel: FilterModel = {
        filterObj: {
          squarefoot: customerDetailPage?.listing?.square_footage,
          zip_code: customerDetailPage?.listing?.zip_code,
          ...(customerDetailPage?.listing?.coupon_code !== null && {
            discount_code: customerDetailPage?.listing?.coupon_code,
          }),
          address: customerDetailPage?.listing?.address,
          state: customerDetailPage?.listing?.state,
          city: customerDetailPage?.listing?.city,

        },
        paginationDetails: paginationDetails,
      };
      dispatch(getProductList(filterModel));
    }, [customerDetailPage?.listing])
  }

  React.useEffect(() => {

    customerDetailPage?.workflow?.map((data) => {
      if (data?.workflow_id === 5) {
        setmlsWorkflow(data)
      } else if (data?.workflow_id === 7) {
        setmmWorkflow(data);
      }

    })

    if (mmWorkflow?.listingWorkflowStep[mmWorkflow?.listingWorkflowStep?.length - 1]?.workflowStep.length > 0) {
      setMmShow(true)
    }
    if (mlsWorkflow?.listingWorkflowStep[mlsWorkflow?.listingWorkflowStep?.length - 1]?.workflowStep.length > 0) {
      setMlsShow(true)
    }

    if (customerDetailPage?.property.length > 0) {
      sethasBackgroundImage(true)
    }

  }, [customerDetailPage?.workflow, mmWorkflow, mlsWorkflow, customerDetailPage?.property])

  const togglePropertyCollapse = () => { setIsPropertyCollapsed(!isPropertyCollapsed); };
  const toggleBrandedCollapse = () => setIsBrandedCollapsed(!isBrandedCollapsed);
  const toggleReshootCollapse = () => setIsReshootCollapsed(!isReshootCollapsed);
  const toggleStagingCollapse = () => setIsStagingCollapsed(!isStagingCollapsed);
  const toggleTwilightCollapse = () => setIsTwilightCollapsed(!isTwilightCollapsed);
  const toggleFloorPlanCollapse = () => setIsFloorPlanCollapsed(!isFloorPlanCollapsed);

  const toggleInstallationCollapse = () => {
    setIsInstallationCollapsed(!isInstallationCollapsed);
  };
  const toggleRemovalCollapse = () => {
    setIsRemovalCollapsed(!isRemovalCollapsed);
  };

  const toggleVideosCollapse = () => {
    setIsVideosCollapsed(!isVideosCollapsed);
  };

  const handleCopyClick = (url: string, id: any) => {
    navigator.clipboard.writeText(url);
    toast.success('linked copied');
  };

  const handleChange = (e) => {
    setMessage(e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('note', message);
    formData.append('address', customerDetailPage?.listing?.address);
    formData.append('customer_name', customerDetailPage?.listing?.customer_name);
    formData.append('listing_id', customerDetailPage?.listing?.id);
    formData.append('email', marketDetails[customerDetailPage?.listing?.market_id]?.email);

    OrderService.messageSend(id, formData).then(
      (response) => {
        toast.success(toTitleCase('email send successfully'));
        setSendMessage((pre) => !pre)
        setMessage('')

      }, (error) => {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        toast.warning(toTitleCase(message));
      }
    )
  };

  const rows = customerDetailPage?.videos;
  const listingRef = useRef();
  const orderSummaryRef = useRef();
  const appointmentDetailRef = useRef();
  const marketingMaterialRef = useRef();
  const mlsRef = useRef();
  const photography = useRef();

  const scrollToRef = (ref) => {
    ref?.current?.scrollIntoView({ behavior: 'smooth' });
    togglePropertyCollapse();
  };

  const showHiRes = () => {
    const hiResProducts = ['ADVANCED', 'Advanced Photo Editing', 'Luxury Photography', 'Large/Print-Size Images +1yr backup'];
    return customerDetailPage.productList.some((product) => hiResProducts.includes(product.description));
  }

  const getAvailablePhotoCount = () => {
    return customerDetailPage.property.length + customerDetailPage.reshoot.length + customerDetailPage.virtual_staging.length + customerDetailPage.virtual_twilight.length;
  }

  const listingHasMatchingProduct = (termToMatch: string):boolean => {
    return customerDetailPage.productList.some((i) => i.description.includes(termToMatch));
  }

  return (
    <>
      <Box sx={{ minWidth: 275 }}>
        <Card

          variant="outlined"
          sx={(theme) => ({
            backgroundColor: hasBackgroundImage ? 'transparent' : '#efefef',
            backgroundImage: hasBackgroundImage ? `url(${REACT_APP_AWS_IMAGE_URL_KEY}${customerDetailPage?.property[0]?.standard_resolution})` : 'none',
            height: '450px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          })}
          className="mb-6 customerDetailPageInner"
        >
          <CardContent>
            <Typography sx={{ fontSize: '3rem', fontWeight: '700', textAlign: 'center' }}
              className={hasBackgroundImage ? 'text-white' : 'text-dark'} gutterBottom>
              {customerDetailPage?.listing?.address} {customerDetailPage?.listing?.unit_number ? "Unit #" + customerDetailPage?.listing?.unit_number : ""}
            </Typography>
            <Typography sx={{ fontSize: '1.875rem', fontWeight: '500', textAlign: 'center' }}
              className={hasBackgroundImage ? 'text-white' : 'text-dark'} gutterBottom>
              {customerDetailPage?.listing ? `${customerDetailPage?.listing?.city}, ${customerDetailPage?.listing?.state} ${customerDetailPage?.listing?.zip_code}` : ' '}
            </Typography>
          </CardContent>
          <CardActions sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
              <Button variant="contained" size="large" onClick={() => scrollToRef(appointmentDetailRef)} sx={{ m: .5 }}>Appointment Detail</Button>
              {mmShow && <Button variant="contained" size="large" onClick={() => scrollToRef(marketingMaterialRef)} sx={{ m: .5 }}>Marketing Material</Button>}
              {mlsShow && <Button variant="contained" size="large" onClick={() => scrollToRef(mlsRef)} sx={{ m: .5 }}>MLS</Button>}
              <Button variant="contained" size="large" onClick={() => scrollToRef(photography)} sx={{ m: .5 }}>Photography</Button>
              <Button variant="contained" size="large" onClick={() => scrollToRef(orderSummaryRef)} sx={{ m: .5 }}>Invoice/Receipt</Button>
            </Box>
          </CardActions>
        </Card>
      </Box>

      {!fromAdmin && (
        <div>
          <span className='contact-head'>Contact Us</span>
          <Box className="w-100 p-md-5 p-3" sx={{ border: '2px solid #1474be' }}>
            <Container fluid>
              <Row>
                <Col md={4} className='m-auto'>
                  <Card className="manage-listing">
                    <CardContent>
                      <Box>
                        <Row>
                          <Col md="8">
                            <Box>
                              <Typography variant="h6" gutterBottom>
                                Phone Number : {marketDetails[customerDetailPage?.listing?.market_id]?.phoneNumber}
                              </Typography>
                              <Typography variant="h6" gutterBottom>
                                Email Address : {marketDetails[customerDetailPage?.listing?.market_id]?.email}
                              </Typography>
                            </Box>
                          </Col>
                          <Col md="4" className='text-md-end'>
                            <Button
                              variant="contained"
                              size="large"
                              onClick={() => setSendMessage((pre) => !pre)}
                            >
                              Message
                            </Button>
                          </Col>

                          {sendMessage && <Col md="12" className='mt-3'>
                              <form onSubmit={handleSubmit}>
                                  <label htmlFor="" className="RL-label">Note <span
                                      className={'text-danger'}>*</span></label>
                                  <TextareaAutosize
                                      className="form-control rlform-control mb-0"
                                      aria-label="empty textarea"
                                      placeholder="add a message/note"
                                      name="instructions"
                                      required
                                      value={message}
                                      onChange={handleChange}
                                  />
                                  <Box className="text-md-end mt-3">
                                      <Button
                                          variant="contained"
                                          size="large"
                                          type="submit"
                                      >
                                          Send
                                      </Button>
                                  </Box>
                              </form>
                          </Col>}
                        </Row>
                      </Box>
                    </CardContent>
                  </Card>
                </Col>
              </Row>
            </Container>
          </Box>
        </div>
      )}


      <ListingDetail
        title="LISTING DETAILS "
        listing={customerDetailPage?.listing}
        appointments={appointmentDetailList?.appointmentsData}
        ref={listingRef}

      />

      {appointmentDetailList?.appointmentsData.length > 0 &&
          <Appointments
              title="APPOINTMENT DETAIL"
              listingId={id}
              appointments={appointmentDetailList?.appointmentsData}
              listing={customerDetailPage?.listing}
              productLists={customerDetailPage?.productList}
              instruction={appointmentDetailList?.groupInstruction}
              ref={appointmentDetailRef}
              setDataFetched={setDataFetched}
          />

      }
      <MLS
        title="MLS"
        listing={customerDetailPage?.listing}
        ref={mlsRef}
        mlsWorkflow={mlsWorkflow}

      />

      <MarketingMateria
        title="MARKETING MATERIAL"
        marketingMaterial={appointmentDetailList?.marketingMaterial}
        ref={marketingMaterialRef}
        mmWorkflow={mmWorkflow}
        is_flyer_enabled={customerDetailPage.listing.is_flyer_enabled && getAvailablePhotoCount() > 0}
        has_branded_photos={listingHasMatchingProduct('Branded Photos') && getAvailablePhotoCount() > 0}
        from_admin={fromAdmin}
        has_photos_available ={getAvailablePhotoCount() > 0}
        is_website_enabled={customerDetailPage?.listing?.is_website_enabled}
      />

      <AccessMediaAccordion
        title="PHOTOGRAPHY"
        data={customerDetailPage?.property}
        isCollapsed={isPropertyCollapsed}
        toggleCollapse={togglePropertyCollapse}
        ref={photography}
        listing={customerDetailPage?.listing}
        allow_hi_res={showHiRes()}
        propertyClass='property'
      />
      <AccessMediaAccordion
        title="BRANDED PHOTOS"
        data={customerDetailPage?.branded}
        isCollapsed={isBrandedCollapsed}
        toggleCollapse={toggleBrandedCollapse}
        listing={customerDetailPage?.listing}
        allow_hi_res={showHiRes()}
        propertyClass='branded'
      />
      <AccessMediaAccordion
        title="RESHOOT/RE-EDITS"
        data={customerDetailPage?.reshoot}
        isCollapsed={isReshootCollapsed}
        toggleCollapse={toggleReshootCollapse}
        listing={customerDetailPage?.listing}
        allow_hi_res={showHiRes()}
        propertyClass='reshoot'
      />
      <AccessMediaAccordion
        title="VIRTUAL STAGING"
        data={customerDetailPage?.virtual_staging}
        isCollapsed={isStagingCollapsed}
        toggleCollapse={toggleStagingCollapse}
        listing={customerDetailPage?.listing}
        allow_hi_res={showHiRes()}
        propertyClass='virtual_staging'
      />
      <AccessMediaAccordion
        title="VIRTUAL TWILIGHT"
        data={customerDetailPage?.virtual_twilight}
        isCollapsed={isTwilightCollapsed}
        toggleCollapse={toggleTwilightCollapse}
        listing={customerDetailPage?.listing}
        allow_hi_res={showHiRes()}
        propertyClass='virtual_twilight'

      />
      <AccessMediaAccordion
        title="2D FLOOR PLAN"
        data={customerDetailPage?.floor_plan}
        isCollapsed={isFloorPlanCollapsed}
        toggleCollapse={toggleFloorPlanCollapse}
        listing={customerDetailPage?.listing}
        allow_hi_res={showHiRes()}
        propertyClass='floor_plan'
      />
      <AccessMediaAccordion
        title="INSTALL PHOTOS"
        data={customerDetailPage?.installation}
        isCollapsed={isInstallationCollapsed}
        toggleCollapse={toggleInstallationCollapse}
        listing={customerDetailPage?.listing}
        allow_hi_res={showHiRes()}
        propertyClass='installation'
      />
      <AccessMediaAccordion
        title="REMOVAL PHOTOS"
        data={customerDetailPage?.removal}
        isCollapsed={isRemovalCollapsed}
        toggleCollapse={toggleRemovalCollapse}
        listing={customerDetailPage?.listing}
        allow_hi_res={showHiRes()}
        propertyClass="removal"
      />

      <div className="accordion rocket-ListAccordion" id="accordionExample">
        <div className="accordion-item">
          <h2 className="accordion-header" id="headingTwo">
            <button className="accordion-button btn btn-sm" type="button" onClick={toggleVideosCollapse} aria-expanded={!isVideosCollapsed}>

              <Badge badgeContent={customerDetailPage?.videos.length} color="primary">
                <span>VIDEOGRAPHY</span>
              </Badge>
            </button>
          </h2>
          <div className={`accordion-collapse ${isVideosCollapsed ? 'collapse' : 'show'}`} aria-labelledby="headingTwo" data-bs-parent="#accordionExample">
            <div className="accordion-body">
              <TableContainer component={Paper}>
                <Table sx={{ minWidth: 300 }} aria-label="customized table">
                  <TableHead>
                    <TableRow>
                      <StyledTableCell>Name</StyledTableCell>
                      <StyledTableCell>Url</StyledTableCell>
                      <StyledTableCell>Unbranded Url</StyledTableCell>
                      <StyledTableCell >Actions</StyledTableCell>

                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rows.map((row) => (
                      <StyledTableRow key={row.id}>
                        <StyledTableCell component="th" scope="row mr-3">
                          <a href={row.url} target="_blank" rel="noopener noreferrer">{row.media_type.name}</a>
                        </StyledTableCell>
                        <StyledTableCell component="th" scope="row mr-3">
                          <a href={row.url} target="_blank" rel="noopener noreferrer">{row.url}</a>
                          <br />
                          {row?.embed_code && <TextareaAutosize className='form-control extra-text' aria-label="empty textarea" placeholder="empty" value={row?.embed_code} />}
                        </StyledTableCell>
                        <StyledTableCell component="th" scope="row mr-3">
                          <a href={row.url_unbranded} target="_blank" rel="noopener noreferrer">{row.url_unbranded}</a>
                          <br />
                          {row?.embed_code_unbranded && <TextareaAutosize className='form-control extra-text' aria-label="empty textarea" placeholder="empty" value={row?.embed_code_unbranded} />}
                        </StyledTableCell>
                        <StyledTableCell component="th" scope="row">
                          <ContentCopyIcon className='icon-lg ms-3' onClick={() => handleCopyClick(row.url, row.id)} />

                        </StyledTableCell>
                      </StyledTableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </div>
          </div>
        </div>
      </div>

      <OrderInfo
        title="Invoice/Receipt"
        listing={customerDetailPage?.listing}
        id={id}
        ref={orderSummaryRef}
      />
    </>


  )
}
