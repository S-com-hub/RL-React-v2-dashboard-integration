import * as React from "react";
// hook-forms
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import {
  FormRemoveInventory,
  RemoveInventorySchema,
} from "./OrderHistorySchema";
// redux
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "react";
// utils
import { formattedDate, shortDate } from "../../../utils/DateFormat";
// grid
// ui
import Title from "../../../shared/components/Title/Title";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import { Row, Col, Modal} from "react-bootstrap";
import { PaginationModel } from "../../../shared/model/Pagination";
import { FilterModel } from "../../../shared/model/FilterModel";
import OrderService from "../../../api/order.service";
import CustomTable from "../../../shared/components/Table/CustomTable";
import { toast } from "react-toastify";
import { toTitleCase } from "../../../utils/TitleCase";
import ImageListing from "../../components/ImageListing/ImageListing"
import RemoveInventory from "../../components/RemoveInventory/RemoveInventory";
import { useNavigate } from 'react-router-dom';
import { niceName } from "../../../utils/Split";
import { RootState } from "../../../redux/store";
import { getAppointmentDetail, getPhotosList } from "../../../redux/order/order.actions";
import Appts from "../AppointmentsList/Appointment";
import TabView from "../../../shared/components/Tab/TabView";

const { REACT_APP_AWS_IMAGE_URL_KEY } = process.env;
interface OrderHistoryProps {
  orderList: any[];
}
const style = {
  marginBottom: '13px',
  marginTop: '13px',
  marginRight: "10px",
  height: '35px'

}
const OrderHistory: React.FunctionComponent<OrderHistoryProps> = ({
  orderList,
}) => {
  // state
  const dispatch: Dispatch<any> = useDispatch();

  // hook-forms
  const methodsRemoveInventory = useForm<FormRemoveInventory>({
    resolver: yupResolver(RemoveInventorySchema),
  });

  const {
    handleSubmit: removeInventoryHandleSubmit,
    control: removeInventoryControl,
  } = methodsRemoveInventory;

  // useState
  const [currentPageActiveProps, setCurrentPageActiveProps] = React.useState<number>(1);
  const [currentPageClosedProps, setCurrentPageClosedProps] = React.useState<number>(1);
  const [currentPageCancelledProps, setCurrentPageCancelledProps] = React.useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = React.useState<number>(6);
  const [pageDataActiveProps, setPageDataActiveProps] = React.useState({
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });
  const [pageDataCancelledProps, setPageDataCancelledProps] = React.useState({
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });
  const [pageDataClosedProps, setPageDataClosedProps] = React.useState({
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });
  const [showRemoveInventoryModal, setShowRemoveInventoryModal] = React.useState(false);
  const [ViewImage, setViewImage] = React.useState(false);
  const toggleInventoryModal = (() => { setShowRemoveInventoryModal((v) => !v); });
  const [removeInventory, setRemoveInventory] = React.useState(null);
  const customerIsParent = useSelector((state: RootState) => state.user.user?.is_parent || false);
  const [images, setImages] = React.useState([]);
  const toggleImageModal = ((an: any) => {
    if (an) {
      setImages(an);
    }

    setViewImage((v) => !v);
    setCheckedImages([])
  });
  const [selectAll, setSelectAll] = React.useState(false);
  const [checkedImages, setCheckedImages] = React.useState([]);
  const handleSelectAll = (() => {
    const isChecked = !selectAll;
    setSelectAll(isChecked);

    const newCheckedImages = isChecked ? images.map(image => image) : [];
    setCheckedImages(newCheckedImages);
  });

  const handleImageCheck = ((imageId: number, filename: string, isChecked: boolean) => {
    let newCheckedImages: any[];
    if (isChecked) {
      newCheckedImages = [...checkedImages, { id: imageId, filename: filename }];
    } else {
      newCheckedImages = checkedImages.filter((image) => image.id !== imageId);
    }
    setCheckedImages(newCheckedImages);
    setSelectAll(newCheckedImages.length === images.length);

  });
  const [loading, setLoading] = React.useState(false);

  const [activeSearchTerm, setActiveSearchTerm] = React.useState("");
  const [closedSearchTerm, setClosedSearchTerm] = React.useState("");

  const handleDownload = (async () => {
    try {
      setLoading(true);
      if (checkedImages.length === 0) {
        toast.warning(toTitleCase("Please select at least one image to download"));
        return;
      }
      const imageUrls = checkedImages.map(image => {
        return `${REACT_APP_AWS_IMAGE_URL_KEY}${image.filename.substring(2)}`;
      });
      const response = await OrderService.getPhotosZip(imageUrls);
      const blob = new Blob([response.data], { type: 'application/octet-stream' });

      const currentDate = new Date();
      const dateString = currentDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).replace(/\//g, '-');

      const timeString = currentDate.toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }).replace(/:/g, '');

      const timestamp = `${dateString}_${timeString}`;

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `images_${timestamp}.zip`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      setCheckedImages([])
    } catch (error) {
      toast.warning(toTitleCase('Error downloading images: ' + error));
    } finally {
      setLoading(false);
    }
  });
  const navigate = useNavigate();
  const handleViewMediaClick = async (listing_id: any) => {
    try {
      await Promise.all([
        dispatch(getPhotosList(listing_id)),
        dispatch(getAppointmentDetail(listing_id))
      ]);
      navigate(`/order-history/manage-listing/${listing_id}`);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const SearchComponent = ({ onSearch, onClear, searchType }) => {
    const [searchInputValue, setSearchInputValue] = React.useState(searchType === "active" ? activeSearchTerm : closedSearchTerm);
    const handleInputChange = (event) => {
      setSearchInputValue(event.target.value);
    };

    const handleSubmit = async (event) => {
      event.preventDefault();
      if (onSearch) {
        onSearch(searchInputValue);
      }
    }

    const handleClear = () => {
      setSearchInputValue("");
      onClear();
    }

    return (
      <form onSubmit={handleSubmit} className={"text-end fs-3"}>
        <input
          className="form-input"
          type="text"
          placeholder="  Search Address..."
          value={searchInputValue}
          onChange={handleInputChange}
          style={style}
        />

        {searchInputValue && (
          <button
            onClick={handleClear}
            className={"rl-dashboard-button rl-btn-secondary p-1"}
            type={"button"}
          >
            clear
          </button>
        )}
        <button className={"p-1 rl-dashboard-button rl-btn-primary"} type="submit">Search</button>
      </form>
    );
  }

  const columns = React.useMemo(
    () => [
      {
        Header: "id",
        accessor: "id",
        show: false,
      },
      {
        Header: "Order Date",
        accessor: "orderDate",
        flex: 1,
      },
      {
        Header: "Address",
        accessor: "address",
        flex: 1,
      },
      {
        Header: "Status",
        accessor: "status",
        flex: 1,
        show: false,
      },
      {
        Header: "Billing Status",
        accessor: "billingStatus",
        flex: 1,
        show: false,
      },
      {
        Header: "City",
        accessor: "city",
        flex: 1,
      },
      {
        Header: "State",
        accessor: "state",
        flex: 1,
      },
      {
        Header: "Zip code ",
        accessor: "zipCode",
        flex: 1,
      },
      {
        Header: "Order Total",
        accessor: "orderTotal",
        flex: 1,
        show: false,
      },
      {
        Header: "",
        accessor: "photos",
        Cell: (props) => {
          const rowIdx = props.row.values?.id;
          return (
            <CustomButton
              onClick={() => { handleViewMediaClick(rowIdx as any) }}
            >
              Manage Listing
            </CustomButton>
          );
        },
        flex: 1,
      },
    ],
    []
  );

  const columnsForParents = [
    { Header: "Customer", accessor: "customer", show: true }, ...columns
  ];

  const colWithoutButton = React.useMemo(
    () => [
      {
        Header: "id",
        accessor: "id",
        show: false,
      },
      {
        Header: "Order Date",
        accessor: "orderDate",
        flex: 1,
      },
      {
        Header: "Address",
        accessor: "address",
        flex: 1,
      },
      {
        Header: "Status",
        accessor: "status",
        flex: 1,
        show: false,
      },
      {
        Header: "Billing Status",
        accessor: "billingStatus",
        flex: 1,
        show: false,
      },
      {
        Header: "City",
        accessor: "city",
        flex: 1,
      },
      {
        Header: "State",
        accessor: "state",
        flex: 1,
      },
      {
        Header: "Zip code ",
        accessor: "zipCode",
        flex: 1,
      },
      {
        Header: "Order Total",
        accessor: "orderTotal",
        flex: 1,
        show: false,
      },
    ],
    []
  );


  const formatRowDataActive = (rawData) => {
    if (rawData) {
      const data = rawData.map((order, index) => {
        return {
          inventoryItems: order?.listing_has_inventory_item,
          photos: order?.ListingPhoto,
          id: order.listing_id,
          address: order.address + (order.unit_number ? " Unit #" + order.unit_number : "" ),
          orderDate: shortDate(order.order_date + 'T00:00:00'),
          status: niceName(order.status),
          billingStatus: order.billing_status,
          city: order.city,
          state: order.state,
          zipCode: order.zip_code,
          orderTotal: order.order_total,
          customer: order.name,
        };
      });
      return data;
    }
  };
  const formatRowDataClosed = (rawData) => {
    if (rawData) {
      const data = rawData.map((order, index) => {
        //unit number not passed through to here
        return {
          inventoryItems: order?.listing_has_inventory_item,
          id: order.listing_id,
          photos: order?.ListingPhoto,
          address: order.address + (order.unit_number ? " Unit #" + order.unit_number : "" ),
          orderDate: shortDate(order.order_date + 'T00:00:00'),
          billingStatus: order.billing_status,
          state: order.state,
          city: order.city,
          zipCode: order.zip_code,
          orderTotal: order.order_total,
          customer: order.name,
        };
      });
      return data;
    }
  };
  const formatRowDataCancelled = (rawData) => {
    if (rawData) {
      const data = rawData.map((order, index) => {
        return {
          address: order.address  + (order.unit_number ? " Unit #" + order.unit_number : "" ),
          orderDate: shortDate(order.order_date + 'T00:00:00'),
          status: niceName(order.status),
          city: order.city,
          state: order.state,
          zipCode: order.zip_code,
          billingStatus: order.billing_status,
          orderTotal: order.order_total,
        };
      });
      return data;
    }
  };
  React.useEffect(() => {
    setPageDataActiveProps((prevState) => ({
      ...prevState,
      rowData: [],
      isLoading: true,
    }));
    const paginationDetails: PaginationModel = {
      page: currentPageActiveProps,
      limit: rowsPerPage,
    };
    const filterModel: FilterModel = {
      paginationDetails: paginationDetails,
      filterParams: "active,new,processing,needs_scheduled,awaiting_confirmation,On Hold",
      searchParams: activeSearchTerm,
      relations:
        [
          'ListingPhoto',
          'ListingPhoto.photo',
        ],
    };
    OrderService.getUserOrderList(filterModel).then(
      (response) => {
        if (response.paginationDetails.totalPages < currentPageActiveProps - 1) {
          setCurrentPageActiveProps(1);
        }
        setPageDataActiveProps({
          isLoading: false,
          rowData: formatRowDataActive(response.orderList),
          totalPages:
            response.paginationDetails.totalPages &&
            response.paginationDetails.totalPages,
          totalRows:
            response.paginationDetails.totalCount &&
            response.paginationDetails.totalCount,
        });
        return Promise.resolve();
      },
      (error) => {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
      }
    );

  }, [currentPageActiveProps, dispatch, activeSearchTerm]);

  React.useEffect(() => {
    // updateCurrentPage()
    setPageDataClosedProps((prevState) => ({
      ...prevState,
      rowData: [],
      isLoading: true,
    }));
    const paginationDetails: PaginationModel = {
      page: currentPageClosedProps,
      limit: rowsPerPage,
    };
    const filterModel: FilterModel = {
      paginationDetails: paginationDetails,
      filterParams: "closed",
      searchParams: closedSearchTerm,
      relations:
        [
          'ListingPhoto',
          'ListingPhoto.photo',

        ],
    };
    OrderService.getUserOrderList(filterModel).then(
      (response) => {
        if (response.paginationDetails.totalPages < currentPageClosedProps - 1) {
          setCurrentPageClosedProps(1);
        }
        setPageDataClosedProps({
          isLoading: false,
          rowData: formatRowDataClosed(response.orderList),
          totalPages:
            response.paginationDetails.totalPages &&
            response.paginationDetails.totalPages,
          totalRows:
            response.paginationDetails.totalCount &&
            response.paginationDetails.totalCount,
        });
        // toast.success(toTitleCase("Admin List Fetched Successfully!"));
        return Promise.resolve();
      },
      (error) => {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
      }
    );
  }, [currentPageClosedProps, dispatch, colWithoutButton, closedSearchTerm]);

  React.useEffect(() => {
    setPageDataCancelledProps((prevState) => ({
      ...prevState,
      rowData: [],
      isLoading: true,
    }));
    const paginationDetails: PaginationModel = {
      page: currentPageCancelledProps,
      limit: rowsPerPage,
    };
    const filterModel: FilterModel = {
      paginationDetails: paginationDetails,
      filterParams: "cancelled",
    };
    OrderService.getUserOrderList(filterModel).then(
      (response) => {
        setPageDataCancelledProps({
          isLoading: false,
          rowData: formatRowDataCancelled(response.orderList),
          totalPages:
            response.paginationDetails.totalPages &&
            response.paginationDetails.totalPages,
          totalRows:
            response.paginationDetails.totalCount &&
            response.paginationDetails.totalCount,
        });
        return Promise.resolve();
      },
      (error) => {
        const message =
          (error.response && error.response.data && error.response.data.message) ||
          error.message ||
          error.toString();
      }
    );
  }, [currentPageCancelledProps, dispatch, colWithoutButton]);

  return (
    <>
     <div className="order-history-content mt-4">
         <TabView
         type="custom" 
         container={false}
         tabs={[
           {
             show: true,
             label: "Appointment View",
             children: <Appts />
           },
           {
             show: true,
             label: "Listing View",
             children: (
               <>
                 <Title>Active Properties</Title>
                 <SearchComponent
                   searchType="active"
                   onSearch={(term) => setActiveSearchTerm(term)}
                   onClear={() => {
                     setActiveSearchTerm("");
                     setCurrentPageActiveProps(1);
                   }}
                 />
                 <Row className="rl-admin-table rl-custom-pagination">
                   <Col className="mt-2 mb-5">
                     {pageDataActiveProps.rowData.length > 0 ? (
                       <CustomTable
                         columns={customerIsParent ? columnsForParents : columns}
                         data={pageDataActiveProps.rowData}
                         isLoading={pageDataActiveProps.isLoading}
                         manualPagination={false}
                         getSelectedPage={setCurrentPageActiveProps}
                         totalRows={pageDataActiveProps.totalRows}
                         rowsPerPage={rowsPerPage}
                         currentPage={currentPageActiveProps}
                       />
                     ) : (
                       <div className="rl-nodata-content mt-2">
                         <p>No active property data available</p>
                       </div>
                     )}
                   </Col>
                 </Row>
               </>
             )
           }
         ]}
         />
        <Title>Closed Properties</Title>
        <SearchComponent
          searchType="closed"
          onSearch={(term) => setClosedSearchTerm(term)}
          onClear={() => {
            setClosedSearchTerm("");
            setCurrentPageClosedProps(1);
          }}
        ></SearchComponent>
        <Row className="rl-admin-table rl-custom-pagination">
          <Col className="mt-2 mb-5">
            {
              pageDataClosedProps.rowData.length > 0 ? <CustomTable
                columns={customerIsParent ? columnsForParents : columns}
                data={pageDataClosedProps.rowData}
                isLoading={pageDataClosedProps.isLoading}
                manualPagination={false}
                getSelectedPage={setCurrentPageClosedProps}
                totalRows={pageDataClosedProps.totalRows}
                rowsPerPage={rowsPerPage}
                currentPage={currentPageClosedProps}
              /> : <div className="rl-nodata-content mt-2">
                <p>no closed property data available</p>
              </div>
            }
          </Col>
        </Row>

        <Title>Canceled Properties</Title>
        <Row className="rl-admin-table rl-custom-pagination">
          <Col className="mt-2 mb-5">
            {
              pageDataCancelledProps.rowData.length > 0 ? <CustomTable
                columns={colWithoutButton}
                data={pageDataCancelledProps.rowData}
                isLoading={pageDataCancelledProps.isLoading}
                manualPagination={false}
                getSelectedPage={setCurrentPageCancelledProps}
                totalRows={pageDataCancelledProps.totalRows}
                rowsPerPage={rowsPerPage}
                currentPage={currentPageCancelledProps}
              /> : <div className="rl-nodata-content mt-2">
                <p>no cancelled property data available</p>
              </div>
            }
          </Col>
        </Row>
        <CustomModal
          showConfirmCallToAction={true}
          show={showRemoveInventoryModal}
          close={toggleInventoryModal}
          footer={false}
          header={true}
          headerTitle="Remove Inventory"
          size="lg"
          className="rl-custom-modal"
        >
          <Modal.Body >
            <RemoveInventory
              removeInventory={removeInventory}
              toggleInventoryModal={toggleInventoryModal}
            />

          </Modal.Body>
        </CustomModal>

        <CustomModal
          showConfirmCallToAction={true}
          show={ViewImage}
          close={toggleImageModal}
          footer={false}
          header={true}
          headerTitle="Image Listing"
          size="lg"
          className="rl-custom-modal"
        >
          <Modal.Body >
            <ImageListing
              images={images}
              handleSelectAll={handleSelectAll}
              handleDownload={handleDownload}
              loading={loading}
              selectAll={selectAll}
              checkedImages={checkedImages}
              handleImageCheck={handleImageCheck}
              awsUrl={REACT_APP_AWS_IMAGE_URL_KEY}
            />

          </Modal.Body>
        </CustomModal>

      </div>
    </>
  );
};

export default OrderHistory;
