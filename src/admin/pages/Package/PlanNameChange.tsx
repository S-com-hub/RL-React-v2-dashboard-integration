import React, { Dispatch } from "react";
import { useLocation } from "react-router-dom";
// hook forms
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  FormPackageChangeName,
  PackageChangeNameSchema,
} from "./PlanChangeNameSchema";
// redux
import { useDispatch, useSelector } from "react-redux";
import {
  editProductVariantsToPackage,
  getPackageById,
  getPlans,
} from "../../../redux/plan/plan.actions";
import { toggleRequestStatus } from "../../../redux/status/status.actions";
import { RootState } from "../../../redux/store";
// utils
import { stopPropagate } from "../../../utils/Propergation";
import { addUnderscore } from "../../../utils/TextFormat";
// modals
import { PackageProductVariantRequestModel } from "../../models/PackageProductVariant";
// ui
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { ButtonGroup, Col, Form, Row } from "react-bootstrap";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import { positionViewType } from "../../../constants/Consts";
import { PackageModel } from "../../../shared/model/Package";

interface PackageNameChangeProps {
  setShowModal?: any;
}

const PackageNameChange: React.FunctionComponent<PackageNameChangeProps> = ({
  setShowModal,
}) => {
  // state
  const dispatch: Dispatch<any> = useDispatch();

  const changeNameAPIStatus: boolean = useSelector(
    (state: RootState) => state.status.successStatus
  );

  const selectedPlan: PackageModel = useSelector(
    (state: RootState) => state.plan.selectedPlan
  );
  const plans: PackageModel[] = useSelector(
    (state: RootState) => state.plan.plans
  );

  const location = useLocation();

  // hook-forms
  const methods = useForm<FormPackageChangeName>({
    resolver: yupResolver(PackageChangeNameSchema),
  });

  // on successful create or update
  React.useEffect(() => {
    if (changeNameAPIStatus) {
      dispatch(getPackageById(+location.pathname.split("/").pop()));
      setShowModal(false);
      dispatch(toggleRequestStatus());
    }
  }, [changeNameAPIStatus]);

  React.useEffect(() => {
    setValue("name", selectedPlan.name);
    setValue("web_position", selectedPlan.web_position);
  }, []);

  const { handleSubmit, control, setValue } = methods;

  const cancelChangeNameHandler = () => {
    setShowModal(false);
  };

  const onSubmit = async (data: FormPackageChangeName) => {
    const { name, web_position } = data;
    let reqData: PackageProductVariantRequestModel = {
      package_id: +location.pathname.split("/").pop(),
      name: name,
      web_position,
      code: addUnderscore(name),
    };
    await dispatch(editProductVariantsToPackage(reqData));

    const found = plans.find(
      (element) =>
        element.category_id === selectedPlan.category_id &&
        element.web_position === web_position &&
        element.id !== selectedPlan.id
    );

    if (found) {
      let foundData: PackageProductVariantRequestModel = {
        package_id: found.id,
        web_position: selectedPlan.web_position,
        isSwap: true,
      };

      await dispatch(editProductVariantsToPackage(foundData));
    }
  };
  return (
    <Form
      className="form"
      autoComplete="off"
      onSubmit={stopPropagate(handleSubmit(onSubmit))}
    >
      <Row className="mb-3">
        <Col>
          <FormInputText name="name" control={control} label="Name" />
        </Col>
      </Row>
      <Row className="mb-3">
        <Col className="form-group rl-dropdown-content rl-service-type rl-select-noinput  mb-4">
          <FormInputDropdown
            name="web_position"
            control={control}
            label="Position"
            options={positionViewType}
            setValue={setValue}
          />
        </Col>
      </Row>

      <ButtonGroup className="my-3 mt-0">
        <CustomButton
          className="btn btn-primary mx-2 rl-btn-primary"
          type="submit"
        >
          Update
        </CustomButton>
        <CustomButton
          className="btn btn-cancel mx-2 rl-btn-secondary"
          onClick={cancelChangeNameHandler}
        >
          Cancel
        </CustomButton>
      </ButtonGroup>
    </Form>
  );
};

export default PackageNameChange;
