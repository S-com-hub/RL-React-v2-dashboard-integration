import React, { Dispatch } from "react";
// redux
import { useDispatch, useSelector } from "react-redux";
import { removeFromOrder } from "../../../../../redux/order/order.actions";
// hook forms
import { useFormContext, useWatch } from "react-hook-form";
// ui
import { Col, Row } from "react-bootstrap";
import CustomButton from "../../../../../shared/components/Button/CustomButton";
import { FormInputText } from "../../../../../shared/components/FormComponents/FormInputText";
import { FormInputTextArea } from "../../../../../shared/components/FormComponents/FormInputTextArea";
import { RootState } from "../../../../../redux/store";

interface CommunityPhotosProps {
  setShowModal?: any;
  code: string;
}

const CommunityPhotos: React.FunctionComponent<CommunityPhotosProps> = ({
  setShowModal,
  code,
}) => {
  const communityMeta = useSelector(
    (state: RootState) => state.order.community_meta
  );

  const dispatch: Dispatch<any> = useDispatch();
  // hook-forms
  const methods = useFormContext();

  const { control, setError, clearErrors, setValue } = methods;

  //community_name watch
  const w_community_name = useWatch({
    control,
    name: "community_name",
  });

  React.useEffect(() => {
    if (w_community_name && w_community_name.length > 0) {
      clearErrors("commeunity_name");
    } else {
      setError("community_name", {
        type: "required",
        message: "community name is required",
      });
    }
  }, [w_community_name]);

  React.useEffect(() => {
    if (Object.keys(communityMeta).length > 0) {
      // clearErrors("community_name");
      setValue("community_name", communityMeta && communityMeta.community_name);

      setValue(
        "special_instructions",
        communityMeta && communityMeta.community_description
      );
    }
  }, [communityMeta]);

  return (
    <>
      <Row className="mb-3 form-group rl-asterisk-input">
        <FormInputText
          name="community_name"
          control={control}
          label="Community Name"
        />
      </Row>
      <Row className="mb-3">
        <FormInputTextArea
          name="special_instructions"
          control={control}
          label={"Special Instructions"}
          placeholder="Please add any special area you want to shoot "
        />
      </Row>

      <Row>
        <Col className="mb-4 mt-4">
          <CustomButton
            className="mx-2 rl-btn-primary"
            onClick={() =>
              w_community_name && w_community_name.length > 0
                ? setShowModal(false)
                : null
            }
          >
            Save
          </CustomButton>
          <CustomButton
            className="mx-2 rl-btn-secondary"
            onClick={(e) => {
              setShowModal(false);
              dispatch(removeFromOrder(code));
              window.location.reload();
            }}
          >
            Cancel
          </CustomButton>
        </Col>
      </Row>
    </>
  );
};

export default CommunityPhotos;
