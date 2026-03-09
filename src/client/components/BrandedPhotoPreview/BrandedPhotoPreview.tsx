import React, { useCallback, useEffect, useState } from "react";
import { Col, Row } from "react-bootstrap";
import { useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import { invImageURL } from "../../../utils/TextFormat";
import styles from './BrandedPhoto.module.css';
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import LanguageIcon from "@mui/icons-material/Language";
import { webAssets, brandedPhotoOverlays } from "../../../constants/Consts";
import CustomerMarketingAlt from "../CustomerMarketingAlt/CustomerMarketingAlt";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@mui/material";
import OrderService from "../../../api/order.service";
import { toast } from "react-toastify";
import { debounce } from "lodash";
import { linearGradient } from "html2canvas/dist/types/css/types/functions/linear-gradient";
import { formatPhoneNumber } from "../../../utils/Validations";
import { useNavigate } from "react-router-dom";
import UserService from "../../../api/user.service";

const BrandedPhotoPreview = (props: Record<string, any>) => {
  const { from = '' } = props;
  const fromAdmin = from == 'admin';
  const methods = useForm();
  const navigate = useNavigate();
  const { control, setValue, handleSubmit } = methods;

  const [selectedMarketingAlt, selectedMarketingAltSecondary] = useWatch({
    control,
    name: ["marketing_alt", "marketing_alt_secondary"],
  });
  const customerDetailList = useSelector((state: RootState) => state.order.CustomerDetailList);
  const userFromState = useSelector((state: RootState) =>  state.order.CustomerDetailList.customer);
  const [user, setUser] = useState(null);
  const [showMarketingAltSecondarySelection, setShowMarketingAltSecondarySelection] = useState(false);
  const [primaryContact, setPrimaryContact] = useState<any>(null);
  const [secondaryContact, setSecondaryContact] = useState(null);
  const [showCoListerTemplate, setShowCoListerTemplate] = useState(false);
  const [overlayImage, setOverlayImage] = useState(brandedPhotoOverlays.default);
  const [primaryColor, setPrimaryColor] = useState(user?.marketing_primary_color || '#000000');
  const [secondaryColor, setSecondaryColor] = useState(null);
  const [loading, setLoading] = useState(false);
  const [primaryUser, setPrimaryUser] = useState(true);
  const [secondaryUser, setSecondaryUser] = useState(true);
  const [marketingAlts, setMarketingAlts] = useState([]);
  const firstImage = customerDetailList?.property[0]?.standard_resolution;
  useEffect(() => {
    const getCustomer = async () => {
      try {
        const response = await UserService.getUserById(customerDetailList.listing.customer_id);
        setUser(response.data);
        setLoading(true)
      } catch (error) {
        setUser(userFromState);
        setLoading(true)
      }
    }
    getCustomer();
    setAgentAsContact('primary');
    if (customerDetailList.listing.marketing_alt) {
      const alt = user?.marketing_alts.find((item) => item.id == customerDetailList.listing.marketing_alt);
      if (alt) {
        setPrimaryContact(alt);
      }
    }
    setAgentAsContact('secondary');
  }, [customerDetailList.listing.customer_id, loading, userFromState])

  useEffect(() => {
    if (user?.marketing_alts) {
      setMarketingAlts(user.marketing_alts);
    }
    if (selectedMarketingAlt && primaryUser) {
      const alt = user?.marketing_alts.find((item) => item.id == selectedMarketingAlt);
      setPrimaryContact(alt);
    }
    if (selectedMarketingAltSecondary && secondaryUser) {
      const alt = user?.marketing_alts.find((item) => item.id == selectedMarketingAltSecondary);
      setSecondaryContact(alt);
    }
  }, [user, selectedMarketingAltSecondary, selectedMarketingAlt]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1900) {
        document.documentElement.style.setProperty("--bp-scale", '.3');
      } else if (window.innerWidth > 1450) {
        document.documentElement.style.setProperty("--bp-scale", '.2');
      } else {
        document.documentElement.style.setProperty("--bp-scale", '.1');
      }
    }
    handleResize();
    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  })

  const handleCoListerChange = (e) => {
    setShowMarketingAltSecondarySelection(!showMarketingAltSecondarySelection);
    setShowCoListerTemplate(!showCoListerTemplate);
    if (e.target.checked) {
      setOverlayImage(brandedPhotoOverlays.colister);
    } else {
      setOverlayImage(brandedPhotoOverlays.default);
    }
  }

  const getMarketingOptions = () => {
    if (marketingAlts) {
      const originalData = marketingAlts;

      let options = originalData.map((item) => {
        return { value: item.id, label: item.name + " | " + item.email + " | " + item.phone };
      });
      return [{ value: "", label: "My Account Information" }, ...options];
    } else {
      return [];
    }
  }

  const setAgentAsContact = (type: 'primary' | 'secondary') => {
    switch (type) {
      case 'primary':
        setPrimaryContact({
          name: user?.name,
          email: user?.email,
          phone: user?.phone,
          website_url: user?.website_url,
          license_number: user?.license_number,
          photo_filename: user?.photo_filename,
          logo_filename: user?.logo_filename
        });
        break;
      case "secondary":
        setSecondaryContact({
          name: user?.name,
          email: user?.email,
          phone: user?.phone,
          website_url: user?.website_url,
          license_number: user?.license_number,
          photo_filename: user?.photo_filename,
          logo_filename: user?.logo_filename
        });
        break;
    }

  }

  const handlePrimaryContactUpdate = (e) => {
    const newVal = e.target.value;
    if (newVal === '') {
      setAgentAsContact('primary');
    } else {
      const alt = user?.marketing_alts.find((item) => item.id == newVal);
      setPrimaryContact(alt);
    }
  }
  const handleSecondaryContactUpdate = (e) => {
    const newVal = e.target.value;
    if (newVal === '') {
      setAgentAsContact('secondary');
    } else {
      const alt = user?.marketing_alts.find((item) => item.id == newVal);
      setSecondaryContact(alt);
    }
  }

  const generateAndDownloadBrandedPhotos = () => {
    const filename = customerDetailList.listing.address.replace(/ /g, '_') + "_branded.zip";
    const listingId = customerDetailList.listing.id;
    const data = {
      primary_contact: { ...primaryContact, photo_filename: invImageURL(primaryContact.photo_filename), phone: formatPhoneNumber(primaryContact.phone) },
      secondary_contact: { ...secondaryContact, photo_filename: invImageURL(secondaryContact.photo_filename), phone: formatPhoneNumber(secondaryContact.phone) },
      brokerage_logo: invImageURL(user?.logo_filename),
      template: showCoListerTemplate ? 'colister' : 'default',
      primary_color: primaryColor,
      secondary_color: secondaryColor
    }
    OrderService.brandedPhotoDownload(filename, listingId, data).then((result) => {
      if (result.success) {
        toast.success('Branded Photos downloaded successfully');
      } else if(result.warning){
        toast.warning(result.msg);
      } else {
        toast.error('Download failed: ' + result.error);
      }
    })
  }

  const debouncedColorUpdate = useCallback(
    debounce((type, color) => {
      switch (type) {
        case 'primary':
          setPrimaryColor(color);
          break;
        case 'secondary':
          setSecondaryColor(color);
          break;
      }
    }, 300), []
  )
  const getEditForm = () => {
    return <Col md={3}>
      <div className={styles['edit-form']}>
        <h3>Edit Form</h3>
        <Row className={`text-center mt-3 mb-3`}>
          <Col md={6}>
            <label>
              <h4>Primary Color:</h4>

              <input
                type={`color`}
                value={primaryColor}
                onChange={(e) => {
                  let newVal = e.target.value;
                  debouncedColorUpdate('primary', newVal);
                }}
              />
            </label>
          </Col>
          {/*<Col md={6}>*/}
          {/*  <label>*/}
          {/*    <h4>Secondary Color:</h4>*/}

          {/*    <input*/}
          {/*      type={`color`}*/}
          {/*      value={secondaryColor}*/}
          {/*      onChange={(e) => {*/}
          {/*        let newVal = e.target.value;*/}
          {/*        debouncedColorUpdate('secondary', newVal);*/}
          {/*      }}*/}
          {/*    />*/}
          {/*  </label>*/}
          {/*</Col>*/}
        </Row>
        <section style={{ marginBottom: '20px' }}>
          <h2>Listing Agent
            <CustomerMarketingAlt
             initialAlts={marketingAlts}
              onSave={undefined}
              onDelete={undefined}
              setContact={setPrimaryContact}
              setPrimaryUser={setPrimaryUser}
              setValue={setValue}/>
            {/* </CustomerMarketingAlt> */}
            </h2>

          <Row>
            <Col md={12}>
              <FormInputDropdown
                name={'marketing_alt'}
                control={control}
                options={getMarketingOptions()}
                placeholder={'My Account Information'}
                defaultValue={customerDetailList.listing.marketing_alt || ""}
                customOnChange={handlePrimaryContactUpdate}
              />
            </Col>
            <Col md={12}>
              <label style={{ fontSize: '1.6rem' }}>
                <input type={'checkbox'} onChange={handleCoListerChange} /> Add Co-lister
                {showMarketingAltSecondarySelection && (
                  <CustomerMarketingAlt
                    initialAlts={marketingAlts}
                    onSave={undefined}
                    onDelete={undefined}
                    setContact={setSecondaryContact}
                    setPrimaryUser={setSecondaryUser}
                    setValue={setValue}/>
                  // </CustomerMarketingAlt>
                )}

              </label>

              {showMarketingAltSecondarySelection && (
                <FormInputDropdown
                  name={'marketing_alt_secondary'}
                  control={control}
                  options={getMarketingOptions()}
                  placeholder={'My Account Information'}
                  defaultValue={""}
                  customOnChange={handleSecondaryContactUpdate}
                />
              )}
            </Col>
            <Col md={12}>
              <div className="text-end">
                <div className={'text-danger'}>*Photo generation may take up to a few minutes</div>
                <button className={'btn btn-primary p-2'} onClick={generateAndDownloadBrandedPhotos}>
                  Generate Photos
                </button>
              </div>

            </Col>
          </Row>
        </section>
      </div>
    </Col>;
  }

  const getBackgroundColor = () => {
    if (showCoListerTemplate) {
      return { background: 'linear-gradient(to right, ' + primaryColor + ', transparent, ' + primaryColor + ')' }
    } else {
      return { backgroundColor: primaryColor }
    }
  }

  const getTextTransformClass = (text: string, position: 'left' | 'right', defaultClass: string) => {
    if (!text) return defaultClass || "";

    const length = text.length;
    let finalClass = defaultClass + ` ${styles[position + "-text-squash"]}`;

    if (length > 25) return finalClass + ` ${styles.squash4}`;
    if (length > 20) return finalClass + ` ${styles.squash3}`;
    if (length > 14) return finalClass + ` ${styles.squash2}`;

    return defaultClass || "";
  }

  const getDefaultTemplateTextTransform = (text: string, defaultClass: string) => {
    if (!text) return defaultClass || "";

    const length = text.length;
    let finalClass = defaultClass + ` ${styles['left-text-squash']}`;

    if (length > 35) return finalClass + ` ${styles.squash4}`;
    if (length > 30) return finalClass + ` ${styles.squash3}`;
    if (length > 25) return finalClass + ` ${styles.squash2}`;
    if (length > 20) return finalClass + ` ${styles.squash1}`;
    return defaultClass || "";
  }

  const goToListing = () => {
    if (fromAdmin) {
      navigate(`/admin/listings/manage-listing/${customerDetailList.listing.id}`);
    } else {
      navigate(`/order-history/manage-listing/${customerDetailList.listing.id}`);;
    }

  }
  return (
    <div>
      <Row>
        <Col md={4}>
          <button className={`btn btn-link`} onClick={goToListing}>Go back to {customerDetailList.listing.address}</button>
        </Col>
      </Row>
      {user && (
        <Row style={{ marginLeft: '20px' }}>
          <Col lg={7} md={9} sm={11} xs={12} className={styles['container-col']}>
            <div className={styles['photo-container']}>
              <div>
                <img src={invImageURL(firstImage)}  alt="main image" className={styles['main-image']} />
              </div>

              <div
                className={showCoListerTemplate ? `${styles['color-layer']} ${styles['co-lister']}` : styles['color-layer']}
                style={getBackgroundColor()}></div>
              <img className={styles['overlay-image']}
                src={overlayImage}
                alt="" />


              {showCoListerTemplate ? (
                <div className={styles["co-lister-information"]}>
                  <div className={styles["agent-brokerage"]}>
                    <img src={invImageURL(user?.logo_filename)} alt="alt" />
                  </div>

                  <div className={styles["primary-headshot"]}>
                    <img src={invImageURL(primaryContact.photo_filename)} alt="alt" />
                  </div>
                  <div className={getTextTransformClass(primaryContact.name, 'left', styles["primary-name"])}>{primaryContact.name}</div>

                  <div className={styles["primary-info-box"]}>
                    <div className={styles["agent-phone"]}>{formatPhoneNumber(primaryContact.phone)}</div>
                    <div className={styles["agent-email"]}>{primaryContact.email}</div>
                    <div className={styles["agent-website"]}>{primaryContact.website_url}</div>
                  </div>
                  <div className={styles["secondary-info-box"]}>
                    <div className={styles["agent-phone"]}>{formatPhoneNumber(secondaryContact.phone)}</div>
                    <div className={styles["agent-email"]}>{secondaryContact.email}</div>
                    <div className={styles["agent-website"]}>{secondaryContact.website_url}</div>
                  </div>

                  <div className={getTextTransformClass(secondaryContact.name, "right", styles["secondary-name"])}>{secondaryContact.name}</div>

                  <div className={styles["secondary-headshot"]}>
                    <img src={invImageURL(secondaryContact.photo_filename)} alt="" />
                  </div>

                </div>
              ) : (
                <div>
                  {user?.logo_filename && (
                    <div className={styles["agent-brokerage"]}>
                      <img src={invImageURL(user?.logo_filename)} className={styles['solo-brokerage-img']} alt="alt" />
                    </div>
                  )}

                  <div className={styles["information"]}>
                    <div className={styles["agent-headshot"]}>
                      <img src={invImageURL(primaryContact?.photo_filename || '')} alt="" />
                    </div>
                    <div className={getDefaultTemplateTextTransform(primaryContact?.name, styles["agent-name"])}>{primaryContact?.name}</div>
                    <div className={styles["agent-phone"]}>{formatPhoneNumber(primaryContact?.phone)}</div>
                    <div className={styles['agent-info-box']}>
                      <div
                        className={styles['agent-email']}>{/*<MailOutlineIcon className={'icon'}/> */}{primaryContact?.email}</div>
                      <div>{/*<LanguageIcon className="icon"/>*/} {primaryContact?.website_url}</div>
                      <div>LIC# {primaryContact?.license_number}</div>

                      {/*<div className={styles['real-estate-logos']}>*/}
                      {/*  <img src={webAssets['eoh-logo']} className={styles['eoh']} alt="EOH"/>*/}
                      {/*  <img src={webAssets['mls-clear']} className={styles['mls']} alt="MLS"/>*/}
                      {/*</div>*/}
                    </div>
                  </div>
                </div>

              )}

            </div>
          </Col>
          {getEditForm()}
        </Row>
      )}

    </div>
  )
}

export default BrandedPhotoPreview;