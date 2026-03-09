import * as React from "react";
import { Carousel, Col, Figure, Row } from "react-bootstrap";
import { HeroBlock, HeroLine, HeroButton } from "../../../shared/components/HeroBlock/HeroBlock";
import TransferCreditModal from "../../../shared/pages/TransferCredits/TransferCreditModal";
import { useDispatch, useSelector } from "react-redux";
import { getCurrentUserRole } from "../../../redux/auth/auth.actions";
import { selectCurrentUserRole } from "../../../redux/auth/auth.selectors";
import { getUserByToken } from "../../../redux/user/user.actions";
import { selectUser } from "../../../redux/user/user.selectors";
import { UserProfileModel } from "../../../shared/model/UserProfile";
import { AffiliateModel } from "../../../admin/models/AffiliateModel";
import { invImageURL } from "../../../utils/TextFormat";
import { AnnouncementModel } from "../../../shared/model/Announcement";
import { RootState } from "../../../redux/store";
import Typography from "@mui/material/Typography";
import { Data } from "@react-google-maps/api";
import { clearOrder } from "../../../redux/order/order.actions";
import { resetPlanState } from "../../../redux/plan/plan.actions";
import { resetInstState } from "../../../redux/inst/inst.actions";
import {
  getAffiliateById,
} from "../../../redux/affiliate/affiliate.actions";
import { selectAffiliateById } from "../../../redux/affiliate/affiliate.selectors";
import { Copy, PencilFill, ArrowLeftRight } from "react-bootstrap-icons";

interface ProfileSummaryProps {
  currentUser: UserProfileModel;
  affiliate?: AffiliateModel;
}

const ProfileSummary: React.FunctionComponent<ProfileSummaryProps> = ({
  currentUser,
  affiliate,
}) => {

  const selectedAffiliate: AffiliateModel = useSelector(selectAffiliateById);
  const dispatch: React.Dispatch<any> = useDispatch();

  const currentUserRole = useSelector(selectCurrentUserRole);
  const selectedUser = useSelector(selectUser);
  const [affiliateId, setAffiliateId] = React.useState<number | null>(null);
  const [showTransferModal, setShowTransferModal] = React.useState<boolean>(false);

  React.useEffect(() => {
    if (affiliate && affiliate.id) {
      setAffiliateId(affiliate.id);
      dispatch(getAffiliateById(affiliate.id));
    }
  }, [affiliate, dispatch, showTransferModal]);

  React.useEffect(() => {
    dispatch(getCurrentUserRole());
    dispatch(getUserByToken());
    dispatch(clearOrder());
    dispatch(resetPlanState());
    dispatch(resetInstState());
  }, []);
  const announcementData: AnnouncementModel[] = useSelector(
    (state: RootState) => state.announcement.lastCreatedAnnouncement
  );

  return (
    <Row >
      <Col md={3}>
        <div className="rl-dashboard-view">

          {currentUser && currentUserRole === "client" && (
            <>
              <Row>
                <Col>
                  <h1 className="avatar__text-box--avatar-name">
                    <span> WELCOME</span>&nbsp;{selectedUser && selectedUser.first_name + " " + selectedUser.last_name}
                    {/* {currentUser.last_name} */}
                  </h1></Col>
              </Row>
              <Row className="avatar rl-avatar-content">
                <Col xs={12} sm={6} md={6} lg={6} className="avatar__image-box">
                  {selectedUser && selectedUser.photo_filename !== null && <Figure>
                    <Figure.Image
                      className="avatar__image"
                      src={selectedUser && invImageURL(selectedUser.photo_filename)}
                    />
                  </Figure>}
                </Col>
                <Col
                  xs={12}
                  sm={6}
                  md={6}
                  lg={6}
                  className="avatar__text-box avatar_logo rl-logo-content"
                >

                  {
                    selectedUser && selectedUser.logo_filename !== null && <Figure>
                      <Figure.Image src={selectedUser && invImageURL(selectedUser.logo_filename)} />
                    </Figure>
                  }

                </Col>
            </Row>
            </>
          )}

        </div>
      </Col>


      <Col md={6} className="ml-3">
        {announcementData.map((data, index) => (
          <React.Fragment key={index}>
            <Typography variant="h2" component="h2" className="mb-4">
              {data.title}
            </Typography>
            <div dangerouslySetInnerHTML={{ __html: data?.message }} />
          </React.Fragment>

        ))}
      </Col>
      <Col xl={3} lg={3} md={6} sm={12} xs={12} className="px-0 mb-0 h-100">
          {selectedAffiliate && <HeroBlock
              title="Credits"
              lines={
                [
                  new HeroLine("Credits Available",selectedAffiliate.credit_balance,"Current number of credits available",
                    [
                      new HeroButton(
                        () => {
                          setShowTransferModal(true);
                        },
                        () => selectedAffiliate.credit_balance > 0,
                        null,
                        "Transfer Credits",
                        "Send Credits",
                        "warning"
                      )
                    ]
                  ),
                  new HeroLine("Credits Used",selectedAffiliate.credits_used,"Credits used for purchases"),
                ]
              }
            >
          </HeroBlock>}
        </Col>
        {selectedAffiliate && <TransferCreditModal
          affiliate={selectedAffiliate}
          showTransferModal={showTransferModal}
          setShowTransferModal={setShowTransferModal}
        />}
    </Row>
  );
};

export default ProfileSummary;
