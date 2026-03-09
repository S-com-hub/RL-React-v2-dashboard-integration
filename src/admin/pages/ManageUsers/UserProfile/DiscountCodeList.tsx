import React, { Dispatch } from "react";
import { ButtonGroup, Col, Form, Modal, Row } from "react-bootstrap";
import { PencilFill, X } from "react-bootstrap-icons";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import CustomButton from "../../../../shared/components/Button/CustomButton";
import { CustomModal } from "../../../../shared/components/Modal/CustomModal";
import TabView from "../../../../shared/components/Tab/TabView";
import DateCell from "../../../../shared/components/Table/Cell/DateCell";
import StatusCell from "../../../../shared/components/Table/Cell/StatusCell";
import CustomTable from "../../../../shared/components/Table/CustomTable";
import Title from "../../../../shared/components/Title/Title";
import { shortDate, TimestampToDate } from "../../../../utils/DateFormat";

import { selectCurrentUserRole } from "../../../../redux/auth/auth.selectors";
import { RootState } from "../../../../redux/store";
import { DiscountCodeModel } from "../../../models/DiscountCode";
import DiscountPlans from "../../DiscountCode/DiscountPlans";
import DiscountServiceVariantView from "../../DiscountCode/DiscountServiceVarinatView";
import { getDiscountById } from "../../../../redux/discount/discount.action";
// import DiscountTabs from "../../DiscountCode/DiscountTabs";

interface DiscountCodeListProps {
  discountData: any;
  type: string;
  id?: number;
  pagination?: boolean;
}

const DiscountCodeList: React.FunctionComponent<DiscountCodeListProps> = ({
  discountData,
  type,
  id,
  pagination,
}) => {
  // navigate
  let navigate = useNavigate();
  const dispatch: Dispatch<any> = useDispatch();
  const adminRole = useSelector(selectCurrentUserRole);
  const [show, setShow] = React.useState(true);
  const selectedUserDiscount: any = useSelector(
    (state: RootState) => state.user.broker
  );

  const selectedDiscountCode: DiscountCodeModel = useSelector(
    (state: RootState) => state.discount.selectedDiscount
  );
  // discount_code Delete Confirmation
  const [showDiscountCodeDeleteModal, setShowDiscountCodeDeleteModal] =
    React.useState(false);
  const toggleModalDiscountCodeDelete = React.useCallback(() => {
    setShowDiscountCodeDeleteModal((v) => !v);
  }, []);

  const [index, setIndex] = React.useState<number>(0);
  const [currentPageDiscountList, setCurrentPageDiscountList] =
    React.useState<number>(1);
  const [selectedDiscountCodeId, setSelectedDiscountCodeId] =
    React.useState<number>(null);
  const [selectedDiscountCodeName, setSelectedDiscountCodeName] =
    React.useState<string>("");
  const [selectedDiscountCodeMarket, setSelectedDiscountCodeMarket] =
    React.useState<number>(null);
  const [rowsPerPage, setRowsPerPage] = React.useState<number>(4);
  const [pageDataDiscountList, setPageDataDiscountList] = React.useState({
    rowData: [],
    isLoading: false,
    // totalPages: 0,
    // totalRows: 0,
  });
  // see list
  const [showSeeListModal, setShowSeeListModal] = React.useState(false);
  const toggleModalSeeList = React.useCallback(() => {
    setShowSeeListModal((v) => !v);
  }, []);

  React.useEffect(() => {
    formatRowDataActive(discountData);
  }, [discountData]);
  const handleServiceList = (
    discountId: number,
    discountCodeName: string,
    market_id: number
  ) => {
    dispatch(getDiscountById(discountId));
    setSelectedDiscountCodeName(discountCodeName);
    setSelectedDiscountCodeId(discountId);
    setSelectedDiscountCodeMarket(market_id);
    switch (type) {
      case "update_profile":
        navigate({
          pathname: "/update-profile",
          search: `?edit=false&discount_code_id=${discountId}`,
        });
        break;
      case "agent_profile":
      case "Agent":
        navigate({
          pathname: `/admin/manage-users/manage-user/${id}`,
          search: `?edit=true&id=${id}&user=agent&discount_code_id=${discountId}`,
        });
        break;
      case "brokerage_profile":
      case "Brokerage":
        navigate({
          pathname: `/admin/manage-users/manage-brokerage/${id}`,
          search: `?edit=true&id=${id}&user=brokerage&discount_code_id=${discountId}`,
        });
        break;
      case "titleCompany_profile":
      case "Title Company":
        navigate({
          pathname: `/admin/manage-users/manage-title-company/${id}`,
          search: `?edit=true&id=${id}&user=titleCompany&discount_code_id=${discountId}`,
        });
        break;
    }
    // // dispatch(getAdvertisementById(advertisementId));
    toggleModalSeeList();
  };
  const [showRemoveInventoryModal, setShowRemoveInventoryModal] =
    React.useState(false);
  const toggleInventoryModal = React.useCallback(() => {
    setShowRemoveInventoryModal((v) => !v);
  }, []);
  let columns = React.useMemo(
    () => [
      {
        Header: "id",
        accessor: "id",
        show: false,
      },
      {
        Header: "Common Discount",
        accessor: "is_common",
        show: false,
      },
      {
        Header: "Market ID",
        accessor: "market_id",
        show: false,
      },
      {
        Header: "Discount Code",
        accessor: "code",
        flex: 1,
      },
      {
        Header: "End Date",
        accessor: "end_date",
        flex: 1,
        Cell: DateCell,
      },
      {
        Header: "Status",
        accessor: "recurrent",
        Cell: StatusCell,
        flex: 1,
        show: true,
      },
      {
        Header: "Services",
        accessor: "services",
        Cell: (props) => {
          const rowIdx = props.row.values;
          const is_common = props.row.values.is_common;
          return (
            <>
              {is_common === 0 ? (
                <span>General</span>
              ) : (
                <div className="rl-table-icon rl-table-seelist">
                  <span className="text-muted">
                    <ButtonGroup>
                      <CustomButton
                        onClick={() =>
                          handleServiceList(
                            rowIdx.id,
                            rowIdx.code,
                            rowIdx.market_id
                          )
                        }
                      >
                        See List
                      </CustomButton>
                    </ButtonGroup>
                  </span>
                </div>
              )}
            </>
          );
        },
        flex: 1,
      },
      {
        Header: adminRole !== "admin" ? "Edit/Delete" : "",
        accessor: "actions",
        disableSortBy: true,
        show: type === "update_profile" ? false : true,
        Cell: (props) => {
          const rowIdx = props.row.values;
          return (
            adminRole !== "admin" && (
              <div className="rl-table-icon">
                <span className="text-muted">
                  <ButtonGroup>
                    <CustomButton
                      icon={<PencilFill className="mx-2" />}
                      onClick={() => handleDiscountCodeEdit(rowIdx.id)}
                    ></CustomButton>
                    <CustomButton
                      className="rl-delete-icon"
                      icon={<X className="mx-2" />}
                      // icon={<TrashFill className="mx-2" />}
                      onClick={() => handleDiscountCodeDelete(rowIdx.id)}
                    ></CustomButton>
                  </ButtonGroup>
                </span>
              </div>
            )
          );
        },
        flex: 1,
      },
    ],
    []
  );
  const handleDiscountCodeEdit = (discountCodeId: number) => {
    navigate(`/admin/discount-codes/manage-discount-code/${discountCodeId}`);
  };

  const handleDiscountCodeDelete = (discountCodeId: number) => {
    setSelectedDiscountCodeId(discountCodeId);
    // dispatch(getDiscountCodetById(discountCodeId));

    toggleModalDiscountCodeDelete();
  };

  const deleteDiscountCodeHandler = () => {
    // dispatch(toggleRequestStatus());
    // dispatch(deleteDiscountCode(selectedDiscountCodeId));
    setTimeout(() => toggleModalDiscountCodeDelete(), 500);
  };

  const formatRowDataActive = (rawData) => {
    const filteredData =
      rawData && rawData.filter((item) => item.is_deleted == 0);
    if (filteredData) {
      const data = filteredData.map((discount, index) => {
        return {
          code: discount.code,
          id: discount.id,
          is_common: discount.is_common,
          recurrent: discount.recurrent,
          market_id: discount.market_id,
          end_date:
            discount.expire_ts &&
            shortDate(TimestampToDate(+discount.expire_ts)),
        };
      });

      return data;
    }
  };
  return (
    <>
      <div>
        {discountData && discountData.length > 0 ? (
          <Row className="rl-admin-table rl-custom-pagination mt-2">
            <Col>
              {discountData && (
                <CustomTable
                  columns={columns}
                  data={formatRowDataActive(discountData)}
                  isLoading={pageDataDiscountList.isLoading}
                  manualPagination={true}
                  getSelectedPage={setCurrentPageDiscountList}
                  noDataMessage="No Discount Codes Found "
                  // totalRows={pageDataDiscountList.totalRows}
                  rowsPerPage={rowsPerPage}
                  currentPage={currentPageDiscountList}
                />
              )}
            </Col>
          </Row>
        ) : (
          <div className="rl-nodata-content mt-2">
            <p>no discount codes data available</p>
          </div>
        )}
   
      </div>
      {/* see list modal */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showSeeListModal}
        close={toggleModalSeeList}
        footer={false}
        header={true}
        headerTitle=""
        size="lg"
      >
        <Modal.Body className="reset-password">
          <Title className="modal-title rl-discountcode-text">
            Discount Code{" "}
            <span style={{ color: "blue" }}>{selectedDiscountCode.code}</span>
          </Title>
          <div className="mt-5 rl-tab-block">
            <TabView
              selectedTab={index}
              type="admin-discount"
              getTabIndex={setIndex}
              tabs={[
                {
                  show,
                  label: "packages",
                  children: (
                    <DiscountPlans
                      editable={false}
                    />
                  ),
                },
                {
                  show: show,
                  label: "services",
                  children: <DiscountServiceVariantView />,
                },
              ]}
            />
          </div>
        </Modal.Body>
      </CustomModal>
      {/* delete confirmation */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showDiscountCodeDeleteModal}
        close={toggleModalDiscountCodeDelete}
        footer={false}
        header={true}
        className="rl-custom-modal rl-confirm-modal"
        headerTitle=""
        size="sm"
      >
        <Modal.Body className="reset-password">
          <Form className="form">
            <Row>
              <span>Are you sure you want to delete this record?</span>
            </Row>
            <ButtonGroup className="my-3 mb-4 mt-4 rl-modal-btn">
              <CustomButton
                onClick={deleteDiscountCodeHandler}
                className="btn btn-primary mx-2 rl-btn-primary"
              >
                Delete
              </CustomButton>
              <CustomButton
                className="btn btn-cancel mx-2 rl-btn-secondary"
                onClick={toggleModalDiscountCodeDelete}
              >
                Cancel
              </CustomButton>
            </ButtonGroup>
          </Form>
        </Modal.Body>
      </CustomModal>
    </>
  );
};

export default DiscountCodeList;
