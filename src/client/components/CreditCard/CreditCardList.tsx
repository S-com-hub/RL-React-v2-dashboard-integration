import React, { Dispatch } from "react";
// redux
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
// utils
import { modifyCreditCardString } from "../../../utils/TextFormat";
// ui
import { Badge, ButtonGroup, Col, Modal, Row } from "react-bootstrap";
import CustomTable from "../../../shared/components/Table/CustomTable";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { PencilFill, X } from "react-bootstrap-icons";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import {
  deleteCard,
  getPaymentCardList,
  setPayingCardId,
  updateCard,
} from "../../../redux/payment/payment.actions";
import { useParams } from "react-router-dom";

interface CreditCardListProps {
  onCardSelect?: any;
  from?: string;
  onCardCountReturned?: any;
  setPrimaryCard?: any;
  currentUserId?: number;
}

const CreditCardList: React.FunctionComponent<CreditCardListProps> = ({
  onCardSelect,
  from,
  onCardCountReturned,
  setPrimaryCard,
  currentUserId,
}) => {

  // store
  const { id } = useParams();
  const dispatch: Dispatch<any> = useDispatch();
  const admin = useSelector((state: RootState) => state.admin.admin);
  const formatRowData = (rawData) => {
    if (rawData) {
      const data = rawData.map((cardData) => {
        if (!cardData.description) {
          console.error('No description for id ' + cardData.id);
        }
        return {
          id: cardData.id,
          customer_id: cardData.customer_id,
          description: modifyCreditCardString(cardData.description),
          name: cardData.first_name,
          is_primary: cardData.is_primary,
        };
      });

      return data;
    }
  };

  const cardList: any[] = useSelector(
    (state: RootState) => state.payment.cardList
  );
  const payingCardId: number = useSelector(
    (state: RootState) => state.payment.payingCardId
  );
  // use_states

  const [cardId, setCardId] = React.useState<number>(null);
  const [pageData, setPageData] = React.useState({
    rowData: [],
    isLoading: true,
  });
  //   delete modal
  const [showCardDeleteModal, setShowCardDeleteModal] = React.useState(false);
  const toggleModalCardDelete = React.useCallback(() => {
    setShowCardDeleteModal((v) => !v);
  }, []);

  // toggle modal order-summary evt
  const creditCardEditHandler = (rowIdx: any) => {
    const customEvent = new CustomEvent("editClicked", { detail: rowIdx });
    window.dispatchEvent(customEvent);
  };

  React.useEffect(() => {
    if (cardList && cardList.length > 0) {
      const primary_card = cardList.find((card) => card.is_primary === 1);
      if (primary_card) {
        dispatch(setPayingCardId(primary_card.id));
        onCardSelect({ card_details: primary_card, type: "default" });
      }
    }
  }, [cardList]);

  const changeSelectedCardHandler = (rowData) => {
    dispatch(setPayingCardId(rowData.id));
  };

  const columns = React.useMemo(
    () => [
      {
        Header: `${from === "update-profile" ? "Primary" : "Select"}`,
        accessor: "is_selected",
        flex: 1,
        Cell: ({ row }) => (
          <Row className="align-items-center">
            {from === "update-profile" ? (
              currentUserId === row.values.customer_id ? (
                <Col className="col-1 d-flex">
                  <input
                    type="radio"
                    name="rowSelect"
                    onChange={() => {
                      setPrimaryCard(row.values.id)
                      onCardSelect({ card_details: row.values, type: "default" });
                    }}
                    checked={row?.original?.id === payingCardId}
                  />
                </Col>
              ) : ''

            ) : (
              <Col className="col-1 d-flex">
                <input
                  type="radio"
                  name="rowSelect"
                  onChange={() => {
                    changeSelectedCardHandler(row.values);
                    onCardSelect({ card_details: row.values, type: "default" });
                  }}
                  checked={row?.original?.id === payingCardId}
                />
              </Col>
            )}

            {row.original.is_primary && from === "order-summary" ? (
              <Col>
                <Badge bg="light" text="dark">
                  PRIMARY
                </Badge>
              </Col>
            ) : null}
          </Row>
        ),
      },
      {
        accessor: "description",
        Header: "Credit Card",
        flex: 1,
      },

      {
        accessor: "id",
        Header: "Credit Card",
        flex: 1,
        show: false,
      },
      {
        accessor: "customer_id",
        Header: 'Card Customer Id',
        show: false,
      },
      {
        accessor: "name",
        Header: "Cardholder Name",
        flex: 1,
      },
      {
        accessor: "action",
        Header: "",
        flex: 1,
        Cell: (props) => {
          const rowIdx = props.row.values;
          const cardCustomerId = props.row.values.customer_id;
          return (
            <div className="rl-table-icon">
              <span className="text-muted">
                {currentUserId === cardCustomerId && (
                  <ButtonGroup>
                    <CustomButton
                      icon={<PencilFill />}
                      onClick={() => {
                        creditCardEditHandler(rowIdx);
                        onCardSelect({ card_details: rowIdx, type: "edit" });
                      }}
                    ></CustomButton>
                    <CustomButton
                      className="pr-3 rl-delete-icon"
                      icon={<X />}
                      onClick={() => {
                        setCardId(rowIdx.id);
                        toggleModalCardDelete();
                      }}
                    ></CustomButton>
                  </ButtonGroup>
                )}
              </span>
            </div>
          );
        },
      },
    ],
    [cardList, payingCardId]
  );

  //   use_effects
  React.useEffect(() => {
    if (cardList) {
      setPageData({
        isLoading: false,
        rowData: formatRowData(cardList),
      });
    }
    onCardCountReturned({ card_count: cardList ? cardList.length : 0 });
  }, [cardList]);

  //   delete card
  const deleteCardHandler = async () => {
    try {
      setPageData({
        rowData: [],
        isLoading: true,
      });
      await toggleModalCardDelete();
      // Assuming `deleteCard` is an asynchronous action that returns a promise
      if (admin) {
        await dispatch(deleteCard(cardId, +id));
        await dispatch(getPaymentCardList(null,+id));
      } else {
        await dispatch(deleteCard(cardId));
        await dispatch(getPaymentCardList());
      }
    } catch (error) {
      // Handle errors here if needed
      console.error("Error:", error);
    }
  };
  return (
    <Row className="rl-admin-table rl-custom-pagination">
      {cardList && (
        <CustomTable
          data={pageData.rowData}
          columns={columns}
          isLoading={pageData.isLoading}
          manualPagination={true}
          noDataMessage="No Card Found "
        />
      )}

      {/* Delete Card Model */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showCardDeleteModal}
        close={toggleModalCardDelete}
        footer={false}
        header={true}
        className="rl-custom-modal rl-confirm-modal"
        headerTitle="Confirm Delete"
        size="sm"
      >
        <Modal.Body className="reset-password rl-modal rl-template-modal">
          <form>
            <Row>
              <span>Are you sure you want to delete this Card ?</span>
            </Row>
            <Row className="mb-4 mt-4 rl-modal-btn">
              <ButtonGroup className="my-1">
                <CustomButton
                  onClick={deleteCardHandler}
                  className="btn btn-primary mx-2"
                >
                  Delete
                </CustomButton>
                <CustomButton
                  className="rl-btn-secondary btn btn-cancel mx-2"
                  onClick={toggleModalCardDelete}
                >
                  Cancel
                </CustomButton>
              </ButtonGroup>
            </Row>
          </form>
        </Modal.Body>
      </CustomModal>
    </Row>
  );
};

export default CreditCardList;
