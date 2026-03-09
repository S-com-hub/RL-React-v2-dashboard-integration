import * as React from "react";
import BlockLine from "../BlockLine/BlockLine";
import FormInputTextArea from "../FormComponents/FormInputTextArea";
import FormInputText from "../FormComponents/FormInputText";
import CustomButton from "../Button/CustomButton";

import { FormInputCheckbox } from "../FormComponents/FormInputCheckbox";
import { LandingPageComponentBindingModel } from "../../model/LandingPageComponentBindingModel";
import { LandingPageComponentType } from "../../../enums/landing-page-component-type.enum";
import { update } from "lodash";
import { Form } from "react-router-dom";

interface ComponentBindingBlockProps {
  binding: LandingPageComponentBindingModel,
  control,
  updateBindingValue?: (binding: LandingPageComponentBindingModel, value: string) => void;
  updateBindingProps?: (binding: LandingPageComponentBindingModel, props: {}) => void;
  setShowAssetSelectionModal?: (show: boolean) => void;
  setShowAssetUploadModal?: (show: boolean) => void;
  setSelectedBinding?: (binding: LandingPageComponentBindingModel) => void;
}

export const ComponentBindingBlock: React.FunctionComponent<ComponentBindingBlockProps> = ({
  binding, 
  control,
  updateBindingValue,
  updateBindingProps,
  setShowAssetSelectionModal,
  setShowAssetUploadModal,
  setSelectedBinding
}) => {
  return (
    <div className="rl-component-binding-block border border-1 border-dark m-3 p-3">
      <BlockLine
        name="Name"
        value={binding.component.name}
        tooltip="The name of the component binding. This is used to identify the binding element in the template."
      />
      <BlockLine
        name="Type"
        value={binding.component.component_type}
        tooltip="Type of the component binding. This indicates what kind of data is expected for this binding."
      />
      <FormInputCheckbox
        name={binding.component.name + "_visible"}
        control={control}
        label="Visible"
        defaultChecked={binding.props?.visible ?? true}
        customOnChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          if(updateBindingProps && binding.props?.visible !== e.target.checked) {
            updateBindingProps(binding, { visible: e.target.checked ? true : false});
          }
        }}
        toolTip="Make this element visible."
        type="checkbox"
      />
      <div className="rl-component-binding-value mt-3 ms-3">
      { binding.component.component_type === LandingPageComponentType.text && (
        <FormInputTextArea
          name={binding.component.name}
          control={control}
          initialValue={binding.value}
          customOnChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          }}
          onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
            if(updateBindingValue && binding.value !== e.target.value) {
                updateBindingValue(binding, e.target.value);
            }
          }}
          placeholder="Enter text"
        />
        )
      }
      { binding.component.component_type === LandingPageComponentType.image && (
        <>
        <FormInputText
          name={binding.component.name}
          control={control}
          initialValue={binding.value}
          customOnChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            if(updateBindingValue && binding.value !== e.target.value) {
                updateBindingValue(binding, e.target.value);
            }
          }}
          placeholder="Enter image URL"
        />
        <div className="rl-button-group d-flex justify-content-center">
            <CustomButton 
              className="rl-btn-primary mx-2 py-2"
              size="sm"
              onClick={() => {
                setSelectedBinding(binding);
                setShowAssetSelectionModal(true);
              }}>
              Select
            </CustomButton>
            <CustomButton
              className="rl-btn-primary py-2"
              size="sm"
              onClick={() => {
                setSelectedBinding(binding);
                setShowAssetUploadModal(true);
              }}>
            Upload
            </CustomButton>
        </div>
        </>      
      )}
      { binding.component.component_type === LandingPageComponentType.video && (
        <>
        <FormInputText
          name={binding.component.name}
          control={control}
          initialValue={binding.value}
          customOnChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            if(updateBindingValue && binding.value !== e.target.value) {
                updateBindingValue(binding, e.target.value);
            }
          }}
          placeholder="Enter video URL"
        />
        <div className="rl-button-group d-flex justify-content-center">
            <CustomButton 
              className="rl-btn-primary mx-2 py-2"
              size="sm"
              onClick={() => {
                setSelectedBinding(binding);
                setShowAssetSelectionModal(true);
              }}>
              Select
            </CustomButton>
            <CustomButton
              className="rl-btn-primary py-2"
              size="sm"
              onClick={() => {
                setSelectedBinding(binding);
                setShowAssetUploadModal(true);
              }}>
            Upload
            </CustomButton>
        </div>
        </>
      )}
      { binding.component.component_type === LandingPageComponentType.headshot && (
        <></>
      )}
      { binding.component.component_type === LandingPageComponentType.logo && (
        <></>
      )}
      </div>
    </div>
  );
};

export default ComponentBindingBlock;