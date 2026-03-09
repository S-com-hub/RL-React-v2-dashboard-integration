import styled from "styled-components";
import React, { forwardRef, Ref, useEffect } from "react";
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import LanguageIcon from '@mui/icons-material/Language';
import PhoneInTalkIcon from '@mui/icons-material/PhoneInTalk';
import "./default.css"
import "./StandardFlyer.css";
import { Flyer } from "../types/flyer"

const StandardFlyer = forwardRef<HTMLDivElement,Flyer>(({data, saveAction, onEdit, flyerScale}, ref) => {
  const [marketingAlt, setMarketingAlt] = React.useState(null);
  const primaryColor = data.primary_color ? data.primary_color : "#ea0012";
  const secondaryColor = data.secondary_color ? data.secondary_color : "black";
  const scale = data.selected_template ? flyerScale : .2;

  const bedIcon = data.asset_photos.find((img) => img.type == 'bed-icon');
  const bathIcon = data.asset_photos.find((img)=> img.type == 'bath-icon');
  const sqFtIcon = data.asset_photos.find((img)=> img.type == 'sqft-icon');
  const eohLogo = data.asset_photos.find((img)=> img.type == 'eoh-logo');
  const mlsClear = data.asset_photos.find((img)=> img.type == 'mls-clear');

  const FlyerContainer = styled.div`
      --flyer-color-primary: ${primaryColor};
      --flyer-color-secondary: ${secondaryColor};
      --flyer-scale: ${scale};
  `;

  useEffect(()=>{
    if (data.marketing_alt_secondary) {
      setMarketingAlt(data.marketing_alt_secondary);
    }
  },[data.marketing_alt_secondary])

  return (
    <div className={`standard-flyer`}>
      <div className="text-center">
        <h3>
          Standard Flyer
          <button
            className={`btn btn-primary p-1 ms-2`}
            onClick={() => onEdit('Standard')}
          >
            Edit Flyer
            <i className="bi-pencil"></i>
          </button>
          <button className={`btn btn-primary p-1 ms-2`} onClick={() => {
            saveAction(ref, `Standard Flyer ${data.listing.address}`);
          }}>
            Save As PDF
          </button>
        </h3>
      </div>

      <FlyerContainer className={`flyer-container`} ref={ref}>
        <div className={`main-image`}>
          <img
            src={data.photos.main?.base64}
            alt="Main Property"
          />
        </div>

        <div className={`overlay-section`}>
          <div className={`info-section`}>
            <div className={`left-info-section`}>
              {/* Price and Details */}
              {data.listing.price && (
                <div className={`price-text`}>OFFERED AT <br/> <span
                  className="price">${data.listing.price.toLocaleString()}</span></div>
              )}

              <div className={`listing-details`}>
                <div className="detail">
                  <img src={bedIcon?.base64} alt="Bed Icon"/> {data.listing.beds} Bedrooms
                </div>
                <div className="detail">
                  <img src={bathIcon?.base64} alt="Bath Icon"/> {data.listing.baths} Bathrooms
                </div>
                <div className="detail">
                  <img src={sqFtIcon?.base64} alt="Sq Ft Icon"/> {data.listing.square_footage.toLocaleString()} Sq Ft
                </div>
              </div>
            </div>

            <div className={`right-info-section`}>
              <div className={'listing-address'}>
                {data.listing.address} <br/>
                {data.listing.city}, {data.listing.state} {data.listing.zip_code}
              </div>
              {/* Description */}
              <div className={`flyer-description`} dangerouslySetInnerHTML={{__html: data.description}}>
              </div>
            </div>
          </div>

          <div className={`secondary-images`}>
            <img
              src={data.photos.secondary[0]?.base64}
              alt="Interior 1"
            />
            <img
              src={data.photos.secondary[1]?.base64}
              alt="Interior 2"
            />
            <img
              src={data.photos.secondary[2]?.base64}
              alt="Interior 3"
            />
          </div>
        </div>

        {/* Contact Info */}
        {data.show_co_lister && marketingAlt
          ? (
            <div className={'co-contact-information'}>
              <div className={'left-column'}>
                <img src={data.customer.headshot_logo.base64} alt="agent image"/>

                <div className="agent-info">
                  <h3 className="agent-name">{data.customer.name.toUpperCase()}</h3>
                  {data.customer.email && (
                    <p><MailOutlineIcon className="icon"/> {data.customer.email}</p>
                  )}

                  {data.customer.phone && (
                    <p><PhoneInTalkIcon className="icon"/> {data.customer.phone}</p>
                  )}

                  {data.customer.website && (
                    <p><LanguageIcon className="icon"/> {data.customer.website}</p>
                  )}

                  {data.customer.license_number && data.show_license_number && (
                    <p>LIC# {data.customer.license_number}</p>
                  )}
                </div>
              </div>

              <div className={'center-column'}>
                <div className={'agent-brokerage'}>
                  <img src={data.customer.brokerage_logo.url} className={'co-lister-brokerage-img'} alt="agent image"/>
                </div>
                <div className={'real-estate-logos'}>
                  <img src={eohLogo?.base64} className={'eoh'} alt="EOH"/>
                  <img src={mlsClear?.base64} className={'mls'} alt="MLS"/>
                </div>
              </div>

              <div className={'right-column'}>
                <div className="agent-info">
                  <h3 className="agent-name">{marketingAlt.name.toUpperCase()}</h3>

                  {marketingAlt.email && (
                    <p>{marketingAlt.email} <MailOutlineIcon className="icon"/></p>
                  )}

                  {marketingAlt.phone && (
                    <p>{marketingAlt.phone} <PhoneInTalkIcon className="icon"/></p>
                  )}

                  {marketingAlt.website_url && (
                    <p>{marketingAlt.website_url} <LanguageIcon className="icon"/></p>
                  )}

                  {marketingAlt.license_number && data.show_license_number && (
                    <p>LIC# {marketingAlt.license_number}</p>
                  )}

                </div>

                <img src={marketingAlt.photo_filename?.base64} alt="agent image"/>
              </div>
            </div>
          )
          : (
            <div className={`contact-information`}>
              <div className={'first-col'}>
                <div className="agent-headshot">
                  <img src={data.customer.headshot_logo.base64} alt="agent image"/>
                </div>
                <div className="agent-info">
                  <h3 className="agent-name">{data.customer.name.toUpperCase()}</h3>
                  <div className={data.show_license_number ? 'with-license-number' : ''}>
                    {data.customer.email && (
                      <p><MailOutlineIcon className="icon"/> {data.customer.email}</p>
                    )}

                    {data.customer.phone && (
                      <p><PhoneInTalkIcon className="icon"/> {data.customer.phone}</p>
                    )}

                    {data.customer.website && (
                      <p><LanguageIcon className="icon"/> {data.customer.website}</p>
                    )}

                    {data.customer.license_number && data.show_license_number && (
                      <p>LIC# {data.customer.license_number}</p>
                    )}
                  </div>

                  <div className={'real-estate-logos'}>
                    <img src={eohLogo?.base64} className={'eoh'} alt="EOH"/>
                    <img src={mlsClear?.base64} className={'mls'} alt="MLS"/>
                  </div>
                </div>
              </div>

              <div className={'agent-brokerage'}>
                <img src={data.customer.brokerage_logo.base64} className={'solo-brokerage-img'} alt="Company Logo"/>
              </div>
            </div>
          )}

        <div className={`flyer-footer`}>
          <div className="left"></div>
          <div className="right"></div>
        </div>
      </FlyerContainer>
    </div>

  );
})

export default StandardFlyer;