import React, { Dispatch, useEffect, useRef, useState } from "react";
import ModernFlyer from "./Designs/ModernFlyer";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import StandardFlyer from "./Designs/StandardFlyer";
import FlyerEditForm from "./FlyerEditForm";
import './FlyerPreview.css';
import { Col, Row } from "react-bootstrap";
import OrderService from "../../../api/order.service";
import { useNavigate } from "react-router-dom";
import { getPhotosList } from "../../../redux/order/order.actions";
import { invImageURL, minimizeAddress } from "../../../utils/TextFormat";
import { FlyerData, IFlyerPhoto } from "./types/flyer";
import { webAssets } from "../../../constants/Consts";
import UserService from "../../../api/user.service";

const FlyerPreview = ({from = ""}) => {
  const fromAdmin = from == 'admin';
  const dispatch: Dispatch<any> = useDispatch();
  const customerDetailList = useSelector((state: RootState) => state.order.CustomerDetailList);
  const selectedListing = useSelector(
    (state: RootState) => state.order.CustomerDetailList.listing
  );

  const [user, setUser] = useState(null);
  const userFromState = useSelector((state: RootState) => state.user.user);

  useEffect(() => {
    const getCustomer = async () => {
      try {
        const response = await UserService.getUserById(selectedListing.customer_id);

        setUser(response.data);
      } catch (error) {
        console.log(error);
        setUser(userFromState);
      }
    }

    getCustomer();
  }, [])

  const flyer = selectedListing.listing_flyer;

  const getBase64FromURL = async (url):Promise<string> => {
    const response = await fetch(url, {
      method: "GET",
      headers: new Headers({"Cache-Control": "no-cache"})
    });
    const blob = await response.blob();
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onload = () => resolve(reader.result.toString());
      reader.onerror = error => reject(error);
    });
  }

  const getFlyerPhotoObject = async (url): Promise<IFlyerPhoto> => {
    return {url: url, base64: await getBase64FromURL(url) || ""}
  }

  const getAllPhotos = () => {
    let property = customerDetailList.property;
    let reshoot = customerDetailList.reshoot;
    let vStaging = customerDetailList.virtual_staging;
    let vTwilight = customerDetailList.virtual_twilight;
    let images = [];
    property.map((img) => images.push(invImageURL(img.standard_resolution)));
    reshoot.map((img) => images.push(invImageURL(img.standard_resolution)));
    vStaging.map((img) => images.push(invImageURL(img.standard_resolution)));
    vTwilight.map((img) => images.push(invImageURL(img.standard_resolution)));
    return images;
  }
  const initialFlyerPhotos = async (): Promise<IFlyerPhoto[]> => {
    const allImages = getAllPhotos();
    let startFlyerPhotos: any[] = [];

    if (flyer?.photos) {
      startFlyerPhotos = JSON.parse(flyer.photos).map((url) => invImageURL(url));
    } else if (allImages.length > 0) {
      const shuffled = allImages.sort(() => 0.5 - Math.random());
      startFlyerPhotos = shuffled.slice(0, 4);
    }

    if (startFlyerPhotos.length == 0) return startFlyerPhotos;

    return await Promise.all(
      startFlyerPhotos.map(async (url)=>{
        let base64 = await getBase64FromURL(url);
        let object: IFlyerPhoto = {url: url, base64: base64};
        storeBase64(object);
        return object;
      })
    );
  };

  const getAssetPhotos = async (): Promise<IFlyerPhoto[]> => {
    const assetUrls = Object.entries(webAssets);
    return await Promise.all(
      assetUrls.map(async(url)=>{
        let base64 = await getBase64FromURL(url[1]);
        let object: IFlyerPhoto = {url: url[1], base64: base64, type: url[0]};
        storeBase64(object);
        return object;
      })
    )
  }

  const s3Bucket = "https://listerimages.s3.amazonaws.com/photos";
  const [template, setTemplate] = React.useState<string>("");
  const [hideEditForm, setHideEditForm] = React.useState<boolean>(true);
  const [flyerDescription, setFlyerDescription] = React.useState<string>(flyer?.description || "");
  const [flyerPrimaryColor, setFlyerPrimaryColor] = React.useState<string>(flyer?.primary_color || user?.marketing_primary_color);
  const [flyerSecondaryColor, setFlyerSecondaryColor] = React.useState<string>(flyer?.secondary_color || user?.marketing_secondary_color);
  const [listingData, setListingData] = React.useState<FlyerData["listing"]>({
    address: minimizeAddress(selectedListing.address),
    city: selectedListing.city,
    state: selectedListing.state,
    zip_code: selectedListing.zip_code,
    price: selectedListing.list_price || 1,
    beds: selectedListing.bed_number,
    baths: selectedListing.bath_number,
    square_footage: selectedListing.square_footage,
    marketing_alt: selectedListing.marketing_alt
  });
  const [flyerPhotos, setFlyerPhotos] = React.useState([]);
  const [showCoLister, setShowCoLister] = React.useState(false);
  const [marketingAltSecondary, setMarketingAltSecondary] = useState(null);
  const [showLicenseNumber, setShowLicenseNumber] = useState(false);
  const [flyerScale, setFlyerScale] = useState(.2);
  const [brokerageLogo, setBrokerageLogo] = useState<IFlyerPhoto|string>(
    user?.logo_filename ? s3Bucket + user?.logo_filename?.slice(1) : ""
  );
  const [primaryHeadshot, setPrimaryHeadshot] = useState<IFlyerPhoto|string>(
    invImageURL(user?.photo_filename)
  );
  const [assetPhotos, setAssetPhotos] = useState<IFlyerPhoto[]>([]);

  const [base64Storage, setBase64Storage] = useState<IFlyerPhoto[]>([]);
  const storeBase64 = (data: IFlyerPhoto) => {
    let lookup = findBase64(data.url);
    if (!lookup) {
      setBase64Storage((prev) => [...prev, data])
    }
  };
  const findBase64 = (url) => {
    return base64Storage.find((entry) => entry.url === url);
  }

  const getAltOptions = async () => {
    if (user) {
      return await Promise.all(
        user.marketing_alts.map(async (alt) => {
          let photoObject = await getFlyerPhotoObject(invImageURL(alt.photo_filename));
          return { ...alt, photo_filename: photoObject };
        })
      )
    }
    return;
  }
  const [altOptions, setAltOptions] = useState([]);

  useEffect(() => {
    initialFlyerPhotos().then((result) => setFlyerPhotos(result));
    getAssetPhotos().then((result) => setAssetPhotos(result));
  }, [])

  useEffect(()=> {
    const handleResize = () => {
      if (window.innerWidth > 1900) {
        setFlyerScale(.4);
      } else if (window.innerWidth > 1450) {
        setFlyerScale(.3);
      } else {
        setFlyerScale(.2);
      }
    }

    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  })

  useEffect(() => {
    //update broker logo and headshot
    if (user) {
      getFlyerPhotoObject(invImageURL(user.photo_filename)).then((res) => setPrimaryHeadshot(res));
      getFlyerPhotoObject(invImageURL(user.logo_filename)).then((res) => setBrokerageLogo(res));
      getAltOptions().then((res) => setAltOptions(res));
    }
  }, [user])

  const navigate = useNavigate();

  let data:FlyerData = {
    listing: listingData,
    customer: {
      name: user?.first_name + " " + user?.last_name,
      email: user?.email,
      website: user?.website_url,
      license_number: user?.license_number,
      phone: user?.phone,
      brokerage_logo: brokerageLogo,
      headshot_logo: primaryHeadshot,
      marketing_alts: altOptions,
      marketing_primary_color: user?.marketing_primary_color,
      marketing_secondary_color: user?.marketing_secondary_color
    },
    description: flyerDescription,
    primary_color: flyerPrimaryColor,
    secondary_color: flyerSecondaryColor,
    photos: {
      main: flyerPhotos[0],
      secondary: [
        flyerPhotos[1],
        flyerPhotos[2],
        flyerPhotos[3]
      ]
    },
    show_co_lister: showCoLister,
    selected_template: template,
    marketing_alt_secondary: marketingAltSecondary,
    show_license_number: showLicenseNumber,
    asset_photos: assetPhotos
  }

  if (typeof brokerageLogo == 'string') {
    getFlyerPhotoObject(data.customer.brokerage_logo).then((result) => {
      setBrokerageLogo(result);
    });
  }
  if (typeof primaryHeadshot == 'string') {
    getFlyerPhotoObject(primaryHeadshot).then((result)=> {
      setPrimaryHeadshot(result);
    })
  }

  if (data.listing.marketing_alt !== null && !data.show_co_lister) {
    let altInfo = data.customer.marketing_alts.find((marketing) => marketing.id === data.listing.marketing_alt);

    if (altInfo) {
      data.customer.name = altInfo.name;
      data.customer.email = altInfo.email;
      data.customer.phone = altInfo.phone;
      data.customer.headshot_logo = altInfo.photo_filename ? altInfo.photo_filename : '';
      data.customer.website = altInfo.website_url;
      data.customer.license_number = altInfo.license_number;
    } else {
      data.listing.marketing_alt = null;
    }
  }

  const modernRef = useRef();
  const standardRef = useRef();

  const getPDFScale = () => {
    if (template) {
      return 1/flyerScale;
    } else {
      return 5;
    }
  }

  const cropImageToFit = (src: string, width: number, height: number): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
        const scaledW = img.naturalWidth * scale;
        const scaledH = img.naturalHeight * scale;
        const offsetX = (width - scaledW) / 2;
        const offsetY = (height - scaledH) / 2;
        ctx.drawImage(img, offsetX, offsetY, scaledW, scaledH);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = src;
    });
  };

  const saveAsPDF = async (ref, fileName) => {
    const flyer = ref.current;

    // Pre-process images that use object-fit: cover so html2canvas renders them cropped
    const coverImgEls = Array.from(
      flyer.querySelectorAll('.main-image img, .secondary-images img')
    ) as HTMLImageElement[];
    const originalSrcs = coverImgEls.map((el) => el.src);

    await Promise.all(
      coverImgEls.map(async (imgEl) => {
        const rect = imgEl.getBoundingClientRect();
        imgEl.src = await cropImageToFit(imgEl.src, rect.width / flyerScale, rect.height / flyerScale);
      })
    );

    const canvas = await html2canvas(flyer, {
      scale: getPDFScale(),
      useCORS: true,
      allowTaint: false,
      backgroundColor: "#ffffff",
    });

    // Restore original srcs
    coverImgEls.forEach((imgEl, i) => { imgEl.src = originalSrcs[i]; });

    const imgData = canvas.toDataURL("image/png");

    // Create a PDF and add the captured image
    const pdf = new jsPDF("portrait", "px", "letter"); // Letter size (8.5" x 11")
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width; // Maintain aspect ratio

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight+3);
    pdf.save(`${fileName}.pdf`); // Save the PDF
  }

  const onEditClick = (selectedTemplate: React.SetStateAction<string>) => {
    setTemplate(selectedTemplate);
    if (selectedTemplate == "") {
      setHideEditForm(true);
    } else {
      setHideEditForm(false);
    }
  }

  const updateFlyerData = (target, newData) => {
    switch (target) {
      case 'flyer':
        setFlyerDescription(newData.description);
        break;
      case 'listing':
        setListingData(newData.listing);
        break;
      case 'primary_color':
        setFlyerPrimaryColor(newData);
        break;
      case 'secondary_color':
        setFlyerSecondaryColor(newData);
        break;
      case 'show_co_lister':
        setShowCoLister(newData);
        break;
      case 'marketing_secondary':
        setMarketingAltSecondary(newData);
        break;
      case 'show_license_number':
        setShowLicenseNumber(newData);
        break;
    }
  }

  const convertFlyerPhotosForDatabase = () => {
    const converted = flyerPhotos.map(({ url }) => {
      return "." + url.slice(s3Bucket.length);
    })
    return JSON.stringify(converted);
  }

  const saveFlyerData = () => {
    OrderService.ListingUpdate(selectedListing.id, {
      list_price: data.listing.price,
      bed_number: data.listing.beds,
      bath_number: data.listing.baths,
      square_footage: data.listing.square_footage,
      marketing_alt: data.listing.marketing_alt,
    }).then((response) => {
      dispatch(getPhotosList(selectedListing?.id));
    });

    OrderService.updateListingFlyer(flyer?.id, {
      description: flyerDescription,
      primary_color: flyerPrimaryColor,
      secondary_color: flyerSecondaryColor,
      photos: convertFlyerPhotosForDatabase(),
    }).then((response) => {})
      .catch((error) => {
        console.error(error);
      })

    setTemplate("");
    setHideEditForm(true);
  }

  const goToListing = () => {
    if (fromAdmin) {
      navigate(`/admin/listings/manage-listing/${selectedListing.id}`);
    } else {
      navigate(`/order-history/manage-listing/${selectedListing.id}`);
    }
  }

  const updateFlyerImages = async (selectedImages: string[]) => {
    //find in flyerPhotos, or get base64 image
    const final = await Promise.all(
      selectedImages.map(async (img) => {
        const searchResult = findBase64(img);
        if (searchResult) {
          return searchResult;
        }
        return await getFlyerPhotoObject(img);
      })
    );

    setFlyerPhotos(final);
  }

  return (
    <div>
      <Row>
        <Col md={4}>
          <button className={`btn btn-link`} onClick={goToListing}>Go back to {selectedListing.address}</button>
        </Col>
      </Row>
      {user && (
        <div className="row" style={{ backgroundColor: "#e3e3e3", paddingTop: '10px', paddingBottom: '10px' }}>
          <div className="col" hidden={template && template !== 'Modern'}>
            <ModernFlyer ref={modernRef} data={data} saveAction={saveAsPDF} onEdit={onEditClick}
                         flyerScale={flyerScale}/>
          </div>
          <div className="col" hidden={template && template !== 'Standard'}>
            <StandardFlyer ref={standardRef} data={data} saveAction={saveAsPDF} onEdit={onEditClick}
                           flyerScale={flyerScale}/>
          </div>
          {!hideEditForm && (
            <div className={`col-4`} hidden={hideEditForm}>
              <FlyerEditForm data={data} flyerPhotos={flyerPhotos} onChange={updateFlyerData} allImages={getAllPhotos()}
                             updateImages={updateFlyerImages} saveData={saveFlyerData}/>
            </div>
          )}
        </div>
      )}
    </div>

  );
};

export default FlyerPreview;
