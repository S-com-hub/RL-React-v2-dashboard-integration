import React, { useCallback, useEffect, useState } from 'react';
import {FormInputText} from "../../../shared/components/FormComponents/FormInputText";
import { Controller, useForm } from "react-hook-form";
import {Col, Form, Row} from "react-bootstrap";
import {FormInputTextArea} from "../../../shared/components/FormComponents/FormInputTextArea";
import ImageSelector from "../ImageSelector/ImageSelector";
import CustomButton from "../../../shared/components/Button/CustomButton";
import {FormInputDropdown} from "../../../shared/components/FormComponents/FormInputDropdown";
import {debounce} from "lodash";
import CustomerMarketingAlt from "../CustomerMarketingAlt/CustomerMarketingAlt";
import TextEditor from "../../../shared/components/TextEditor/TextEditor";
import { FlyerData, IFlyerPhoto } from "./types/flyer";

interface IProps {
  data: FlyerData;
  onChange: (target, newData) => void;
  allImages: string[];
  updateImages: any;
  saveData: () => void;
  flyerPhotos: IFlyerPhoto[];
}
const FlyerEditForm = ({data, onChange, allImages, updateImages, saveData, flyerPhotos}: IProps) => {
  const methods = useForm();
  const {control, setValue, handleSubmit} = methods;
  const [showMarketingAltSecondarySelection, setShowMarketingAltSecondarySelection] = useState(false);
  const [addressSizeAdjustment, setAddressSizeAdjustment] = useState(0)

  const getFlyerImages = () => {
    let images: string[] = [];

    if (flyerPhotos.length > 0) {
      images = flyerPhotos.map((img) => {
        return img ? img.url : "";
      })
      return images;
    }

    if (data.photos.main) images.push(data.photos.main.url);


    data.photos.secondary.map((url)=>{
      if (url) images.push(url.url);
    })

    return images;
  }
  const [selectedFlyerImages, setSelectedFlyerImages] = React.useState<string[]>(getFlyerImages);

  const handleMarketingUpdate = (value) => {
    let newVal = value.target.value;

    onChange('listing', {...data, listing: {...data.listing,
        marketing_alt: newVal == "" ? null : newVal,
      }});
  };

  const handleMarketingSecondaryUpdate = (e) => {
    let alt = data.customer.marketing_alts.find((marketing) =>marketing.id === e.target.value);
    if (alt) {
      onChange('marketing_secondary', alt);
    } else if (e.target.value === "") {
      onChange('marketing_secondary', {
        name: data.customer.name,
        email: data.customer.email,
        phone: data.customer.phone,
        license_number: data.customer.license_number,
        photo_filename: data.customer.headshot_logo,
        website_url: data.customer.website
      });
    }
  }

  React.useEffect(() => {
    setValue('address', data.listing.address);
    setValue('price', data.listing.price);
    setValue('bed_number', data.listing.beds);
    setValue('bath_number', data.listing.baths);
    setValue('square_footage', data.listing.square_footage);
    setValue('marketing_alt', data.listing.marketing_alt || null);
  })

  useEffect(() => {
    setSelectedFlyerImages(getFlyerImages);
  }, [flyerPhotos]);

  useEffect(()=>{
    document.documentElement.style.setProperty('--address-font-adjustment', addressSizeAdjustment + "px");
  }, [addressSizeAdjustment])

  const updateFlyer = (newData) => {
    onChange('flyer',{...data, description: newData.description});
  }

  const updateListing = (newData) => {
    onChange('listing', {...data, listing: {...data.listing,
        price: newData.price,
        beds: newData.bed_number,
        baths: newData.bath_number,
        square_footage: newData.square_footage,
      }});
  }

  const getMarketingOptions = () => {
    const originalData = data.customer.marketing_alts;

    let options = originalData.map((item) => {
      return {value: item.id, label: item.name + " | " + item.email + " | " + item.phone};
    });

    return [{value: "", label: "My Account Information"},...options];
  }

  const validateListingMarketingAlt = (altId) => {
    const options = getMarketingOptions();
    const alt = options.find((item) => item.value === altId);
    return !alt ? '' : altId;
  }

  const debouncedColorUpdate = useCallback(
    debounce((type, color) => {
      onChange(type, color);
      }, 300), []
  )
  const handleFlyerDescriptionUpdate = (content) => {
    updateFlyer({description: content});
  };

  const handleCoListerChange = (e) =>{
    onChange('show_co_lister', !data.show_co_lister);
    setShowMarketingAltSecondarySelection(!data.show_co_lister);
    onChange('marketing_secondary', {
      name: data.customer.name,
      email: data.customer.email,
      phone: data.customer.phone,
      license_number: data.customer.license_number,
      photo_filename: data.customer.headshot_logo,
      website_url: data.customer.website
    });
  }

  function handleLicenseNumberChange() {
    onChange('show_license_number', !data.show_license_number);
  }

  return (
    <div style={{ maxWidth: '600px', margin: 'auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px', backgroundColor: 'white' }}>
      <h1>Edit Flyer</h1>

      <section>
        <ImageSelector restImages={allImages} selectedImages={selectedFlyerImages} maxSelectable={4} updateImages={updateImages} />

        <Row className={`text-center mt-3 mb-3`}>
          <Col md={6}>
            <label>
              <h4>Primary Color:</h4>

              <input
                type={`color`}
                value={data.primary_color}
                onChange={(e) => {
                  let newVal = e.target.value;
                  debouncedColorUpdate('primary_color', newVal);
                }}
              />
            </label>
          </Col>
          <Col md={6}>
            <label>
              <h4>Secondary Color:</h4>

              <input
                type={`color`}
                value={data.secondary_color}
                onChange={(e) => {
                  let newVal = e.target.value;
                  debouncedColorUpdate('secondary_color', newVal);
                }}
              />
            </label>
          </Col>
        </Row>

        <Row>
          <Col md={12}>
            <label style={{fontSize: "1.6rem"}}>Description</label>
            <Controller
              render={({field}) =>
                <TextEditor {...field} onChange={handleFlyerDescriptionUpdate} style={'basic'} />
              }
              name={"description"}
              control={control}
              defaultValue={data.description}
            />
          </Col>
        </Row>
      </section>
      {/* Listing Information Section */}
      <section style={{marginBottom: '20px'}}>
        <h2>Listing Information</h2>
        <Row>
          <Col md={6}>
            <label>
              <h4>Address Size Adjustment</h4>
              <div className={'input-group'}>
                <button className={'btn btn-outline-secondary p-2 fs-3'} onClick={() => {
                  if (addressSizeAdjustment > -20) {
                    setAddressSizeAdjustment(addressSizeAdjustment - 1);
                  }
                }}>-</button>
                <input className={'form-control fs-3'} value={addressSizeAdjustment} type="number" min={-20} max={20} disabled={true} />
                <button className={'btn btn-outline-secondary p-2 fs-3'} onClick={()=> {
                  if (addressSizeAdjustment < 20) {
                    setAddressSizeAdjustment(addressSizeAdjustment + 1);
                  }
                }}>+</button>
              </div>
            </label>
          </Col>
        </Row>
        <Form onSubmit={handleSubmit(updateListing)}>
          <Row>
            <Col md={4}>
              <FormInputText
                name={`price`}
                label={`Price`}
                type={`number`}
                control={control}
              />
            </Col>
            <Col md={4} >
              <FormInputText
                name={`bed_number`}
                label={`Beds`}
                type={`number`}
                control={control}
              />
            </Col>
            <Col md={4} >
              <FormInputText
                name={`bath_number`}
                label={`Baths`}
                type={`number`}
                control={control}
              />
            </Col>
            <Col md={4} >
              <FormInputText
                name={`square_footage`}
                label={`Sq Ft`}
                type={`number`}
                control={control}
              />
            </Col>
          </Row>
          <Row className={`justify-content-end`}>
            <Col md={4} className={`text-end`}>
              <button type={`submit`} className={`btn btn-primary p-2`}>Update Listing Info</button>
            </Col>
          </Row>
        </Form>

        <Row>
          <label style={{fontSize: "1.6rem"}}>
            <input type="checkbox" onChange={handleLicenseNumberChange}/> Show License Number
          </label>
        </Row>

      </section>

      {/* Account Information Section */}
      <section style={{marginBottom: '20px' }}>
        <h2>Listing Agent <CustomerMarketingAlt initialAlts={data.customer.marketing_alts} onSave={undefined} onDelete={undefined}></CustomerMarketingAlt></h2>
        <Row>
          <Col md={12}>
            <FormInputDropdown
              name={'marketing_alt'}
              control={control}
              options={getMarketingOptions()}
              placeholder={'My Account Information'}
              defaultValue={validateListingMarketingAlt(data.listing.marketing_alt)}
              customOnChange={handleMarketingUpdate}
            />
          </Col>
          <Col>
            <label style={{ fontSize: '1.6rem' }}>
              <input type={'checkbox'} onChange={handleCoListerChange}/> Add Co-lister
              {showMarketingAltSecondarySelection && (
                <CustomerMarketingAlt initialAlts={data.customer.marketing_alts} onSave={undefined} onDelete={undefined}></CustomerMarketingAlt>
              )}
            </label>

            {showMarketingAltSecondarySelection && (
              <FormInputDropdown
                name={'marketing_alt_secondary'}
                control={control}
                options={getMarketingOptions()}
                placeholder={'My Account Information'}
                defaultValue={""}
                customOnChange={handleMarketingSecondaryUpdate}
              />
            )}
          </Col>
        </Row>
      </section>
      <div className={`text-end`}>
        <button className={`btn btn-primary p-2`} onClick={saveData}>Save & Close</button>
      </div>
    </div>
  );
};

export default FlyerEditForm;
