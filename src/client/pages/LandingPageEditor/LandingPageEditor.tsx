import React, { Dispatch, useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { AffiliateModel } from "../../../admin/models/AffiliateModel";
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import { Row, Col, ButtonGroup, Form, Modal, ListGroup, Nav, Tab } from "react-bootstrap";
import { UserProfileModel } from "../../../shared/model/UserProfile";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { selectAffiliateById, selectComponentBindings } from "../../../redux/affiliate/affiliate.selectors";
import CustomButton from "../../../shared/components/Button/CustomButton";
import ComponentBindingBlock from "../../../shared/components/ComponentBindingBlock/ComponentBindingBlock";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import { LandingPageEditorForm, LandingPageEditorSchema } from "./LandingPageEditorSchema";
import GenericLandingPage from "../../../shared/pages/Affiliate/LandingPages/GenericLandingPage";
import { toast } from "react-toastify";
import {
  getAffiliateById,
  updateLandingPageBinding,
  updateLandingPageComponentBindings,
  getAffiliateLinks,
  getTemplateBindings,
  getLandingPage,
  getLandingPages,
  bindLandingPage,
  getLandingPageAssets,
} from "../../../redux/affiliate/affiliate.actions";
import { 
  selectTemplateBindings,
  selectLandingPageBinding,
  getAffiliateConfig
} from "../../../redux/affiliate/affiliate.selectors";
import { REACT_APP_BASE_URL, REACT_APP_REDIRECT_URL } from "../../../config";
import { bind, get, set, update } from "lodash";
import Spinner from "../../../shared/components/Spinner/Spinner";
import HeroBlock, { HeroLine} from "../../../shared/components/HeroBlock/HeroBlock";
import Dropzone from "react-dropzone-uploader";
import { TemplateBindingModel } from "../../../shared/model/TemplateBindingModel";
import { LandingPageModel } from "../../../shared/model/LandingPageModel";
import { LandingPageAssetModel } from "../../../shared/model/LandingPageAssetModel";
import { LandingPageBindingModel } from "../../../shared/model/LandingPageBindingModel";
import { LandingPageComponentBindingModel } from "../../../shared/model/LandingPageComponentBindingModel";
import { UpdateLandingPageBindingDTO } from "../../../shared/dto/updateLandingPageBinding.dto";
import { UpdateLandingPageComponentBindingDTO } from "../../../shared/dto/updateLandingPageComponentBinding.dto";
import { AffiliateConfig, TemplateBindingSpecs, TemplateBindingSpec } from "../../../constants/affiliate.constant";
import { Component } from "react-image-crop";
import { Update } from "history";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import ImageUpload from "../../../shared/components/ImageUpload/ImageUpload";
import VideoUpload from "../../../shared/components/ImageUpload/VideoUpload";
// import { relative } from "@sentry/core";
import { LandingPageAssetType } from "../../../enums/landing-page-asset-type.enum";
import { LandingPageAssetSource } from "../../../enums/landing-page-asset-source.enum";
import { LandingPageComponentType } from "../../../enums/landing-page-component-type.enum";

interface LandingPageEditorProps {
  currentUser: UserProfileModel
}

const LandingPageEditor: React.FunctionComponent<LandingPageEditorProps> = ({
  currentUser,  
}) => {

  // state
    const dispatch: Dispatch<any> = useDispatch();
    const navigate = useNavigate();
  // hook-forms
    const methods = useForm<LandingPageEditorForm>({
        resolver: yupResolver(LandingPageEditorSchema()),
    });
    const { handleSubmit, control, reset, setValue, getValues, watch } = methods;

    const initLandingPageEditor = (getTemplateBindingsFn,getLandingPageFn) => {
        getLandingPageFn();
        getTemplateBindingsFn();
        setPageDataLoaded(true);
    }

    const { affiliateId } = useParams();
    const [pageDataLoaded, setPageDataLoaded] = React.useState<boolean>(false);
    const [isDirty, setIsDirty] = React.useState<boolean>(false);
    const [image_asset_id, setImageAssetId] = React.useState<string>(null);
    const [video_asset_id, setVideoAssetId] = React.useState<string>(null);
    const [showAssetSelectionModal, setShowAssetSelectionModal] = React.useState<boolean>(false);
    const [showAssetUploadModal, setShowAssetUploadModal] = React.useState<boolean>(false);

    const [refreshFrame, setRefreshFrame] = React.useState<number>(0);
    const [selectedLandingPage, setSelectedLandingPage] = React.useState<LandingPageModel>(null);
    const [componentBindingDictionary, setComponentBindingDictionary] = React.useState<{ [key: string]: LandingPageComponentBindingModel }>({});
    const [selectedBinding, setSelectedBinding] = React.useState<LandingPageComponentBindingModel>(null);

    const affiliate: AffiliateModel = useSelector(selectAffiliateById);
    const templateBindings: TemplateBindingModel = useSelector(selectTemplateBindings);
    const landingPageBinding: LandingPageBindingModel = useSelector(selectLandingPageBinding);
    const defaultComponentProps = {
        visible: true,
    };

    useEffect(() => {
        setValue("name", selectedLandingPage ? selectedLandingPage.name : "generic");
    }, [selectedLandingPage]);

    const landingPages = useSelector((state: any) => state.affiliate.landingPages);
    const landingPageImageAssets = useSelector((state: any) => state.affiliate.landingPageImageAssets);
    const landingPageVideoAssets = useSelector((state: any) => state.affiliate.landingPageVideoAssets)
    const affiliateConfig: AffiliateConfig = useSelector(getAffiliateConfig);

    React.useEffect(() => {
        dispatch(getLandingPages());
    }, []);

    React.useEffect(() => {
        dispatch(getLandingPageAssets(affiliate.id, LandingPageAssetType.image));
        dispatch(getLandingPageAssets(affiliate.id, LandingPageAssetType.video));
    }, [affiliate, dispatch]);

    useEffect(() => {
        if(landingPageBinding && landingPageBinding.landing_page) {
            setSelectedLandingPage(landingPageBinding.landing_page);
        } else if(landingPages && landingPages.length > 0) {
            setSelectedLandingPage(landingPages[0]);
        } else {
            setSelectedLandingPage(null);
        }
    }, [landingPages,landingPageBinding]);

    useEffect(() => {
        if(selectedLandingPage) {
            dispatch(bindLandingPage(affiliate.id, selectedLandingPage.id));
            setRefreshFrame(refreshFrame + 1);
        }
    }, [selectedLandingPage]);

    const getAffiliateLabel = (affiliate: AffiliateModel | null) => {
        if (affiliate) {
            return `${affiliate.name} (#${affiliate.id})`;
        }
        return '';
    };  

    const getAbsoluteUrl = (url: string) => {
        if(url) {
            if (url.startsWith("http://") || url.startsWith("https://")) {
                return url;
            }
            return `${REACT_APP_BASE_URL}/#${url}`;
        }
        return url;
    }

    const getTemplateBindingLines = () => {
        let lines = [];
        if (templateBindings) {
            let keys = Object.keys(templateBindings).sort();
            keys.forEach((key) => {
                let value = templateBindings[key];
                let spec = affiliateConfig.bindings[key];
                let tooltip = spec ? spec.tooltip : '';
                lines.push(new HeroLine(key, value, tooltip));
            });
        }
        return lines;
    };

    const getLandingPageOptions = () => {
        if(landingPages) {
            return landingPages.map((page: any) => ({
                value: page.name,
                label: page.title,
                data: page
            }));
        }
    };
    const getSourceAndTypeFromUrl = (url: string): [LandingPageAssetSource,string] => {
        if(url) {
            if(url.startsWith(affiliateConfig.landingPageAssetSourceConfigs[LandingPageAssetSource.samples].baseUrl)) {
                return [LandingPageAssetSource.samples, url.substring(affiliateConfig.landingPageAssetSourceConfigs[LandingPageAssetSource.samples].baseUrl.length + 1)];
            } else if(url.startsWith(affiliateConfig.landingPageAssetSourceConfigs[LandingPageAssetSource.affiliate].baseUrl)) {
                return [LandingPageAssetSource.affiliate, url.substring(affiliateConfig.landingPageAssetSourceConfigs[LandingPageAssetSource.affiliate].baseUrl.length + 1)];
            }
        }
        return [LandingPageAssetSource.other, url];
    }

    const getLandingPageAssetId = (binding: LandingPageComponentBindingModel) => {
        const [sourceType, relativeUrl] = getSourceAndTypeFromUrl(binding.value);
        if(sourceType === LandingPageAssetSource.other) {
            ;
        } else {
            let landingPageAssets = binding.component.component_type === LandingPageComponentType.image ? landingPageImageAssets : landingPageVideoAssets;
            let asset = landingPageAssets.find((asset: LandingPageAssetModel) => { return asset.source_type == sourceType && asset.relative_url == relativeUrl });
            if(asset) {
                return asset.id;
            }
        }
        return null;
    }
    const getLandingPageAssetOptions = (assetType: LandingPageAssetType) => {
        let landingPageAssets = assetType === LandingPageAssetType.image ? landingPageImageAssets : landingPageVideoAssets;
        if (landingPageAssets) {
            return landingPageAssets.map((asset: any) => ({
                value: asset.id,
                label: asset.title,
                data: asset
            }));
        }
        return [];
    };
    React.useEffect(() => {
        if (affiliateId) {
            initLandingPageEditor(
                () => { dispatch(getTemplateBindings(Number(affiliateId))) },
                () => { dispatch(getLandingPage(Number(affiliateId))) }
            );
        }
    }, [affiliateId, dispatch]);

    React.useEffect(() => {
        if(selectedBinding) {
            setValue("image_asset_id", getLandingPageAssetId(selectedBinding));
        }
    }), [selectedBinding, landingPageImageAssets, landingPageVideoAssets, setValue];

    const handleCancel = () => {
        window.open("", "_self");
        window.close();    
    }   

    const updateBindingValue = (binding: LandingPageComponentBindingModel, value: string) => {
        const updatedBinding = componentBindingDictionary[binding.component.name];
        const newBinding = { ...(updatedBinding ?? binding), value };
        componentBindingDictionary[binding.component.name] = newBinding;
        setComponentBindingDictionary(componentBindingDictionary);
        setIsDirty(true);
    }

    const updateBindingProps = (binding: LandingPageComponentBindingModel, props: {}) => {
        const updatedBinding = componentBindingDictionary[binding.component.name];
        const newBinding = updatedBinding ?? binding;
        const newProps = { ...newBinding.props, ...props };
        newBinding.props = newProps;
        componentBindingDictionary[binding.component.name] = newBinding;
        setComponentBindingDictionary(componentBindingDictionary);
        setIsDirty(true);
    }

    const getAssetAbsoluteUrl = (sourceType: LandingPageAssetSource, relativeUrl: string): string => {
        let baseUrl = affiliateConfig.landingPageAssetSourceConfigs[sourceType];
        if(baseUrl) {
            return `${baseUrl}/${relativeUrl}`;
        }
        return relativeUrl;
    }
    const updateLandingPageAssetBinding = (binding: LandingPageComponentBindingModel, asset: LandingPageAssetModel) => {
        const updatedBinding = componentBindingDictionary[binding.component.name];
        const newBinding = { ...(updatedBinding ?? binding), 
            value: getAssetAbsoluteUrl(asset.source_type, asset.relative_url), 
            props: { ...(updatedBinding ?? binding).props, asset_id: asset.id } };
        componentBindingDictionary[binding.component.name] = newBinding;
        setComponentBindingDictionary(componentBindingDictionary);
        setIsDirty(true);
    }

    const revertLandingPageAssetBinding = (binding: LandingPageComponentBindingModel) => {
        let newDictionary = { ...componentBindingDictionary };
        if (newDictionary[binding.component.name]) {
            delete newDictionary[binding.component.name];
        }
        setComponentBindingDictionary(newDictionary);
    }

    const getBindingComponents = () => {
        let components = [];
        landingPageBinding.component_bindings.forEach((binding) => {
            binding = componentBindingDictionary[binding.component.name] || binding;
            binding.landing_page_binding = { id: landingPageBinding.id };
            binding.props = { ...defaultComponentProps, ...(typeof binding.props === 'string' ? JSON.parse(binding.props) : binding.props) };
            components.push(
                <ComponentBindingBlock
                    binding={binding}
                    control={control}
                    updateBindingValue={updateBindingValue}
                    updateBindingProps={updateBindingProps}
                    setShowAssetSelectionModal={setShowAssetSelectionModal}
                    setShowAssetUploadModal={setShowAssetUploadModal}
                    setSelectedBinding={setSelectedBinding}
                    key={binding.component.name}
                />
            );
        });
        return components;
    }

    const getUpdatedLandingPageBinding = (landingPage: LandingPageModel) => {
        const updatedLandingPageBinding: LandingPageBindingModel = {
            landing_page: landingPage,
            component_bindings: landingPageBinding.component_bindings.map((binding) => {
                const updatedBinding = componentBindingDictionary[binding.component.name];
                if (updatedBinding) {
                    return {
                        ...binding,
                        ...updatedBinding
                    };
                } else {
                    return binding;
                }
            })
        }
        return updatedLandingPageBinding;
    }
    const handleSelectAssetChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const assetId = e.target.value;
        const selectedAsset = landingPageImageAssets.find((asset: LandingPageAssetModel) => asset.id === Number(assetId));
        if (selectedAsset) {
            updateLandingPageAssetBinding(selectedBinding, selectedAsset);
        }
    }
    const handleSelectLandingPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selecteLandingPageName : string = e.target.value;
        const selectedPage = landingPages.find((page: LandingPageModel) => page.name === selecteLandingPageName);
        if(selectedPage) {
            setSelectedLandingPage(selectedPage);
            setValue("name", selectedPage.name);
        }
    }

    const isImageBinding = (binding: LandingPageComponentBindingModel) => {
        return binding ? binding.component.component_type === LandingPageComponentType.image : false;
    }

    const isVideoBinding = (binding: LandingPageComponentBindingModel) => {
        return binding ? binding.component.component_type === LandingPageComponentType.video : false;
    }   
    const getVideoUploadParams = (file) => {
        const body = new FormData()
        body.append('fileField', file)
        return { url: `/affiliate/${affiliateId}/landing-page-asset/video`, body }
    };

    const handleVideoUploadChangeStatus = ({ meta, file, remove }: any, status: string) => {
        if (status === 'done') {
            setVideoAssetId(meta.id);
            updateLandingPageAssetBinding(selectedBinding, { id: meta.id, title: meta.name, relative_url: meta.relative_url, source_type: LandingPageAssetSource.affiliate });
            remove();
        } else if (status === 'error_upload') {
            toast.error(`Error uploading video: ${file.name}`);
        }
    }
    const handleVideoUploadSubmit = (files: any, allFiles: any) => {
    }

    const onSubmit = async (data: LandingPageEditorForm) => {
        toast.dismiss();
        try {
            const updatedLandingPageBinding: LandingPageBindingModel = getUpdatedLandingPageBinding(selectedLandingPage);
            const landingPageBindingDTO: UpdateLandingPageBindingDTO = {
                affiliate: { id: Number(affiliateId) },
                landing_page: { id: updatedLandingPageBinding.landing_page.id},
            }
            const componentBindingDTOs: UpdateLandingPageComponentBindingDTO[] = updatedLandingPageBinding.component_bindings.map((binding) => {
                return {
                    landing_page_binding: { id: binding.landing_page_binding.id },
                    component: { id: binding.component.id },
                    value: binding.value,
                    props: JSON.stringify(binding.props)
                };
            });
            await dispatch(updateLandingPageBinding(Number(affiliateId),landingPageBindingDTO));
            await dispatch(updateLandingPageComponentBindings(Number(affiliateId), componentBindingDTOs));
            setRefreshFrame(refreshFrame + 1);
        } catch (error) {
            const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
            toast.error(message, { autoClose: false });
        }
    }
    return ( templateBindings && landingPageBinding &&
        <div className="">
            { pageDataLoaded ? (
            <>
            <Form onSubmit={handleSubmit(onSubmit)} className="rl-custom-form">
                <Row className="mb-3">
                    <Col col={12}>
                            <h1 className="text-center">Landing Page Editor for Affiliate {getAffiliateLabel(affiliate)}</h1>
                    </Col>
                </Row>
                <Row className="mb-3 gap-2">
                    <Col xl={3} lg={4} md={6} sm={12} className="rl-hero-border">
                        <FormInputDropdown
                            label="Landing Page Template"
                            placeholder="Choose a template"
                            name="name"
                            control={control}
                            options={getLandingPageOptions()}
                            setValue={setValue}
                            customOnChange={(e) => handleSelectLandingPageChange(e)}
                            defaultValue="generic"
                            showEndAdornment={false}
                        />

                    </Col>
                    <Col xl={6} lg={6} md={6} sm={12}>
                        <div className="container-fluid h-100">
                            <div className="row rl-hero-block h-100">
                                <div className="col-4">
                                    <span className="rl-attribute-name">Template Name: </span>
                                </div>
                                <div className="col-6">
                                    <span className="rl-attribute-value">{ selectedLandingPage && selectedLandingPage.name }</span>
                                </div>
                                <div className="col-4">
                                    <span className="rl-attribute-name">Template Description: </span>
                                </div>
                                <div className="col-6">
                                    <span className="rl-attribute-value">{ selectedLandingPage && selectedLandingPage.description }</span>
                                </div>
                            </div>
                        </div>
                    </Col>
                    <Col md={2} sm={12} className="rl-button-group ">
                        <ButtonGroup>
                            <CustomButton 
                                type="submit" 
                                className="rl-btn-primary mx-2"
                                disabled={!isDirty || !selectedLandingPage}
                            >
                                Save
                            </CustomButton>
                            <CustomButton
                                className="rl-btn-secondary"
                                onClick={() => handleCancel()}
                            >
                                Close
                            </CustomButton>
                        </ButtonGroup>
                    </Col>
                </Row>
                <Row>
                    <Col xl={9} lg={9} md={9} sm={12}>
                        <iframe
                            key={refreshFrame}
                            src={getAbsoluteUrl(affiliate?.affiliate_link || '')}
                            width="100%"
                            height="600px"
                            title="Landing Page Preview"
                        />
                    </Col>
                    <Col xl={3} lg={3} md={3} sm={12}>
                        <h1>Landing Page Bindings</h1>
                        <Tab.Container defaultActiveKey="component-bindings">
                            <Nav variant="tabs" className="mb-3">
                                <Nav.Item>
                                    <Nav.Link eventKey="component-bindings">Component Bindings</Nav.Link>
                                </Nav.Item>
                                <Nav.Item>
                                    <Nav.Link eventKey="template-bindings">Template Bindings</Nav.Link>
                                </Nav.Item>
                            </Nav>
                            <Tab.Content>
                                <Tab.Pane eventKey="component-bindings">
                                    <HeroBlock
                                        title="Component Bindings"
                                    >
                                        { getBindingComponents() }
                                    </HeroBlock>
                                </Tab.Pane>
                                <Tab.Pane eventKey="template-bindings">
                                    <HeroBlock
                                        title="Template Bindings"
                                        lines={ getTemplateBindingLines() }
                                    />
                                </Tab.Pane>
                            </Tab.Content>
                        </Tab.Container>
                    </Col>
                </Row>
            </Form>
            <CustomModal
                showConfimCallToAction={true}
                show={showAssetSelectionModal}
                close={() => setShowAssetSelectionModal(false)}
                header="True"
                headerTitle="Select Landing Page Asset"
                size="md"
                className="rl-customer-modal"
                control={control}
                >
                    <Modal.Body className="rl_modal rl-template-modal">
                        <Form className="form" autoComplete="off"
                        >
                            <Row className="mb-3">
                                <Col col={12}>
                                    <FormInputDropdown
                                        placeholder="Select Image Asset"
                                        name="image_asset_id"
                                        control={control}
                                        disabled={!selectedBinding}
                                        options={getLandingPageAssetOptions(isVideoBinding(selectedBinding) ? LandingPageAssetType.video : LandingPageAssetType.image)}
                                        customOnChange={ 
                                            (e) => handleSelectAssetChange(e)
                                        }
                                        setValue={setValue}
                                        showEndAdornment={false}
                                    />
                                </Col>
                            </Row>
                            <Row className="mb-4 rl-modal-btn">
                            <Col md={12} className="rl-button-group">
                                <CustomButton
                                    className="rl-btn-primary mx-2"
                                    onClick={() => {
                                        setShowAssetSelectionModal(false);
                                        setRefreshFrame(refreshFrame + 1);
                                    }}
                                    >
                                Save
                                </CustomButton>
                                <CustomButton
                                className="rl-btn-secondary"
                                onClick={() => {
                                    revertLandingPageAssetBinding(selectedBinding);
                                    setShowAssetSelectionModal(false);
                                }}
                                >
                                Cancel
                                </CustomButton>
                            </Col>
                            </Row>
                        </Form>
                    </Modal.Body>
                </CustomModal>
                <CustomModal
                    showConfimCallToAction={true}
                    show={showAssetUploadModal && isImageBinding(selectedBinding)}
                    close={() => setShowAssetUploadModal(false)}
                    header="True"
                    headerTitle="Upload Landing Page Image Asset"
                    size="md"
                    className="rl-customer-modal"
                    control={control}
                    >
                        <Modal.Body className="rl_modal rl-template-modal">
                            <Form className="form" autoComplete="off"
                            >
                                <Row className="mb-3">
                                    <Col col={12}>
                                        <ImageUpload
                                            getImageURL={
                                                (response) => {
                                                    updateLandingPageAssetBinding(selectedBinding, response)
                                                    setImageAssetId(response.id);
                                                    setShowAssetUploadModal(false);
                                                }
                                            }
                                            type="landing_page_asset"
                                            modalClosed={() => setShowAssetUploadModal(false)}
                                        />
                                    </Col>
                                </Row>
                            </Form>
                        </Modal.Body>
                    </CustomModal>
                    <CustomModal
                        showConfimCallToAction={true}
                        show={showAssetUploadModal && isVideoBinding(selectedBinding)}
                        close={() => setShowAssetUploadModal(false)}
                        header="True"
                        headerTitle="Upload Landing Page Video Asset"
                        size="md"
                        className="rl-customer-modal"
                        control={control}
                        >
                            <Modal.Body className="rl_modal rl-template-modal">
                                <Form className="form" autoComplete="off"
                                >
                                    <Row className="mb-3">
                                        <Col col={12}>
                                            <VideoUpload
                                                getVideoURL={
                                                    (response) => {
                                                        updateLandingPageAssetBinding(selectedBinding, response)
                                                        setVideoAssetId(response.id);
                                                        setShowAssetUploadModal(false);
                                                    }
                                                }
                                                type="landing_page_asset"
                                                modalClosed={() => setShowAssetUploadModal(false)}
                                            />
                                        </Col>
                                    </Row>
                                </Form>
                            </Modal.Body>
                        </CustomModal>
                </>
            ) : (
                <Spinner />
            )}
        </div>
    );
}

export default LandingPageEditor;