import React, { Dispatch } from "react";
import { useNavigate } from "react-router-dom";
// hook forms
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  FormPackageChangeName,
  PackageChangeNameSchema,
} from "./PlanChangeNameSchema";
// redux
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import {
  editProductVariantsToPackage,
  getPackageById,
  getPlans,
} from "../../../redux/plan/plan.actions";
// modals
import { AddOnModel } from "../../../shared/model/AddOn";
import { PackageModel } from "../../../shared/model/Package";
import { PackageProductVariantRequestModel } from "../../models/PackageProductVariant";
// utils
import { addUnderscore } from "../../../utils/TextFormat";
import { positionViewType } from "../../../constants/Consts";
import { stopPropagate } from "../../../utils/Propergation";
// ui
import { ButtonGroup, Col, Form, Modal, Row } from "react-bootstrap";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import PlanServiceVariantList from "./PlanServiceVariantList";
import { List } from "react-bootstrap-icons";


interface PlanProps {}

const Plan: React.FunctionComponent<PlanProps> = () => {
  const dispatch: Dispatch<any> = useDispatch();

  const activePackage: PackageModel = useSelector(
    (state: RootState) => state.plan.selectedPlan
  );

  const plans: PackageModel[] = useSelector(
    (state: RootState) => state.plan.plans
  );

  const selectedPlanProductVariantList: AddOnModel[] = useSelector(
    (state: RootState) => state.plan.selectedPlanProductVariantList
  );

  let navigate = useNavigate();

  // hook-forms
  const methods = useForm<FormPackageChangeName>({
    resolver: yupResolver(PackageChangeNameSchema),
  });

  const { handleSubmit, control, setValue } = methods;

  // use states
  // change package details
  const [showChangePackageDetailsModal, setShowChangePackageDetailsModal] =
    React.useState(false);
  const toggleModalPackageDetails = React.useCallback(() => {
    setShowChangePackageDetailsModal((v) => !v);
  }, []);

  const handlePackageProductsVariantUpdate = async () => {
    // update
    const product_varients = selectedPlanProductVariantList.reduce((result, element) => {
      if (element.new_price != null) {
        result.push({price: element.new_price, package_product_variant_id: element.package_variant_id})
      }
      return result;
    }, [])

    const data: PackageProductVariantRequestModel = {
      package_id: activePackage.id,
      product_varients,
      web_position: activePackage.web_position,
      name: activePackage.name,
    };

    dispatch(editProductVariantsToPackage(data));
    dispatch(getPackageById(activePackage.id));
    navigate(-1);
  };

  React.useEffect(() => {
    setValue("name", activePackage.name);
    setValue("web_position", activePackage.web_position);
  }, []);

  const onSubmit = async (data: FormPackageChangeName) => {
    const { name, web_position } = data;

    const found = plans.find(
      (element) =>
        element.category_id === activePackage.category_id &&
        element.web_position === web_position &&
        element.id !== activePackage.id
    );

    if (found) {
      await dispatch(
        editProductVariantsToPackage({
          package_id: found.id,
          web_position: activePackage.web_position,
          name: found.name,
          isSwap:true
        })
      );
    }
    await dispatch(
      editProductVariantsToPackage({
        package_id: activePackage.id,
        name: name,
        web_position,
        code: addUnderscore(name),
      })
    );
    await dispatch(getPlans({}));
    await dispatch(getPackageById(activePackage.id))
    await toggleModalPackageDetails()
  };

  return (
    <div className="rl-custom-form rl-admin-form-bg rl-package-content">
      <Row>
        <Col sm={12} xs={12} className="custom-form-bg">
          <Row>
            <Col md="auto" className="flex_center">
              <h1 className="rl-page-title mb-5">Update Package</h1>
            </Col>
            <Col className="flex">
              <CustomButton
                className="btn btn-cancel ms-2 rl-btn-secondary rl-edit-package-btn"
                onClick={toggleModalPackageDetails}
                icon={<List />}
              ></CustomButton>
            </Col>
          </Row>

          <PlanServiceVariantList editable={true} />
        </Col>
      </Row>
      <Row className="text-start mt-5">
        <Col md={10}>
          <ButtonGroup>
            <CustomButton
              className="btn btn-primary me-2 rl-btn-primary"
              onClick={handlePackageProductsVariantUpdate}
            >
              Update
            </CustomButton>
            <CustomButton
              className="btn btn-cancel ms-2 rl-btn-secondary"
              onClick={() => navigate(-1)}
            >
              Cancel
            </CustomButton>
          </ButtonGroup>
        </Col>
      </Row>

      <CustomModal
        showConfirmCallToAction={true}
        show={showChangePackageDetailsModal}
        close={toggleModalPackageDetails}
        footer={false}
        header={true}
        className="rl-custom-modal rl-confirm-modal"
        headerTitle="Change Package Details"
        size="sm"
      >
        <Modal.Body className="reset-password">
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
                  showEndAdornment={false}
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
                onClick={toggleModalPackageDetails}
              >
                Cancel
              </CustomButton>
            </ButtonGroup>
          </Form>
        </Modal.Body>
      </CustomModal>
    </div>
  );
};

export default Plan;
