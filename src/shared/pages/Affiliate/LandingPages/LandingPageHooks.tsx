import React, { Dispatch } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import CompactRegistrationForm from "../../Register/CompactRegistrationForm";
import { LandingPageBindingModel } from "../../../model/LandingPageBindingModel";
import { TemplateBindingModel } from "../../../model/TemplateBindingModel";
import AffiliateService from "../../../../api/affiliate.service";
import Title from "../../../components/Title/Title";
import CustomButton from "../../../components/Button/CustomButton";
import { ButtonGroup, Col, Container, Row, Image } from "react-bootstrap";
import { ArrowLeft, PersonFill } from "react-bootstrap-icons";
import { LandingPageComponentBindingModel } from "../../../model/LandingPageComponentBindingModel";
import { 
    getLandingPage,
    getDefaultLandingPageBinding, 
} from "../../../../redux/affiliate/affiliate.actions";

export const defaultComponentProps = {
    visible: true,
};

async function getDefaultComponentBindings(name: string) {
    const componentBindingDictionary: { [key: string]: LandingPageComponentBindingModel } = {};
    const landingPageBinding = await AffiliateService.getDefaultLandingPageBinding(name);
    landingPageBinding.component_bindings.forEach((binding) => {
        binding.value = binding.value ?? '';
        binding.props = Object.assign({}, defaultComponentProps, binding.props || {});
        componentBindingDictionary[binding.component.name] = binding;
    });
    return componentBindingDictionary;
}

export function useDefaultBinding(id: number) {
    const [landingPageName, setLandingPageName] = React.useState<string>(null);
    const [componentBindingDictionary, setComponentBindingDictionary] = React.useState<{ [key: string]: LandingPageComponentBindingModel }>({});
    const dispatch: Dispatch<any> = useDispatch();
    React.useEffect(() => {
        if (id) {
            AffiliateService.getLandingPageById(Number(id)).then((landingPage) => {
                setLandingPageName(landingPage.name);
            });
        } else {
            const elems = document.location.hash.split('/');
            if (elems.length > 2 && elems[elems.length - 2] === 'landing-page') {
                const landingPageName = elems[elems.length - 1];
                setLandingPageName(landingPageName);
            }
        }
    }, [id]);
    React.useEffect(() => {
        if (landingPageName) {
            getDefaultComponentBindings(landingPageName).then((bindings) => {
                setComponentBindingDictionary(bindings);
            });
        }
    }, [landingPageName]);

    return componentBindingDictionary;
}

const getBindingProps = (componentBinding: LandingPageComponentBindingModel, templateBindings: TemplateBindingModel) => {
  let props = Object.assign({}, defaultComponentProps, (typeof componentBinding.props === 'string' ? JSON.parse(componentBinding.props) : componentBinding.props) || {});
  return props;
}

const getBindingValue = (componentBinding: LandingPageComponentBindingModel, templateBindings: TemplateBindingModel) => {
  let value = '';
  if(componentBinding) {
    value = componentBinding.value ?? '';
    if(value && typeof value === 'string' && templateBindings) {
      value = value.replace(/\$\{([^}]+)\}/g, (_, key) => templateBindings[key] || '');
    }
  }
  return value;
}

const getComponentBindings = (landingPage: LandingPageBindingModel, templateBindings: TemplateBindingModel) => {
    const componentBindingDictionary: { [key: string]: LandingPageComponentBindingModel } = {};
    landingPage.component_bindings.forEach((binding) => {
        const bindingValue = getBindingValue(binding, templateBindings);
        const bindingProps = getBindingProps(binding, templateBindings);
        const resolvedBinding = Object.assign({}, binding, { value: bindingValue }, { props: bindingProps });
        componentBindingDictionary[binding.component.name] = resolvedBinding;
    });
    return componentBindingDictionary;
}

export function useAffiliateBinding(affiliateId: number) {
    const dispatch: Dispatch<any> = useDispatch();
    const templateBindings: TemplateBindingModel = useSelector((state: any) => state.affiliate.templateBindings);
    const landingPageBinding: LandingPageBindingModel = useSelector((state: any) => state.affiliate.landingPageBinding);
    const [componentBindingDictionary, setComponentBindingDictionary] = React.useState<{ [key: string]: LandingPageComponentBindingModel }>({});

    React.useEffect(() => {
        if (affiliateId) {
            dispatch(getLandingPage(affiliateId));
        }
    }, [affiliateId, dispatch]);

    React.useEffect(() => {
        if (landingPageBinding && templateBindings) {
            const bindingDictionary = getComponentBindings(landingPageBinding, templateBindings);
            setComponentBindingDictionary(bindingDictionary);
        }
    }, [landingPageBinding, templateBindings]);
    return componentBindingDictionary;
}