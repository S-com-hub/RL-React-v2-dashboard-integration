import React, { Dispatch, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { UserProfileModel } from "../../../shared/model/UserProfile";
import { Row, Col, ButtonGroup, Form, Modal, ListGroup, Card, Badge } from "react-bootstrap";
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import { FormInputAsyncSelect } from "../../../shared/components/FormComponents/FormInputAsyncSelect";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import { HeroBlock, HeroLine, HeroButton } from "../../../shared/components/HeroBlock/HeroBlock";
import { toast } from "react-toastify";
import { AffiliateModel } from "../../../admin/models/AffiliateModel";
import { formatPhoneNumber } from "../../../utils/Validations";
import { AffiliateTier } from '../../../enums/affiliate-tier.enum';
import { AffiliateConfig } from "../../../constants/affiliate.constant";
import AffiliateReferralList from "./AffiliateReferralList";
import TransferCreditModal from "../../../shared/pages/TransferCredits/TransferCreditModal";
import {
  getAffiliateById,
} from "../../../redux/affiliate/affiliate.actions";
import { 
  selectAffiliateById,
  getAffiliateConfig
} from "../../../redux/affiliate/affiliate.selectors";
import { Copy, PencilFill, ArrowLeftRight } from "react-bootstrap-icons";
import { toTitleCase } from "../../../utils/TitleCase";

interface AffiliateDashboardPageProps {
  currentUser: UserProfileModel;
  affiliate: AffiliateModel;
}

const AffiliateDashboardPage: React.FunctionComponent<AffiliateDashboardPageProps> = ({
    currentUser,
    affiliate
}) => {
  const dispatch: Dispatch<any> = useDispatch();
  const navigate = useNavigate();
  const [showTransferModal, setShowTransferModal] = React.useState<boolean>(false);
  const [receivingCustomer, setReceivingCustomer] = React.useState<UserProfileModel | null>(null);
  const [affiliateId, setAffiliateId] = React.useState<number | null>(null);

  const handleLinkEdit = (affiliate: AffiliateModel) => {
    navigate(`/landing-page/${affiliate.id}`, {
    });
  }

  useEffect(() => {
    if (affiliate && affiliate.id) {
      setAffiliateId(affiliate.id);
      dispatch(getAffiliateById(affiliate.id));
    }
  }, [affiliate, dispatch, showTransferModal]);

  const selectedAffiliate: AffiliateModel = useSelector(selectAffiliateById);

  const affiliateConfig: AffiliateConfig = useSelector(getAffiliateConfig);
  
  const getAbsoluteUrl = (url: string) => {
    const baseUrl = process.env.REACT_APP_BASE_URL;
    if(url) {
      if (url.startsWith("http://") || url.startsWith("https://")) {
        return url;
      }
      return `${baseUrl}/#${url}`;
    }
    return url;
  }

  const handleLinkCopy = (link: string) => {
      let absoluteUrl = getAbsoluteUrl(link);
      navigator.clipboard.writeText(absoluteUrl).then(() => {
      toast.success("Affiliate link copied to clipboard!");
    }).catch((error) => {
      toast.error("Failed to copy affiliate link.");
      console.error("Copy failed:", error);
    });
  };

  const getAffiliateBadge = (tier: AffiliateTier) => {
    let bg = "black";
    let fg = "light";
    switch (tier) {
      case AffiliateTier.normal:
        bg = "black";
        fg = "light";
        break;
      case AffiliateTier.bronze:
        bg = "saddlebrown";
        fg = "light";
        break;
      case AffiliateTier.silver:
        bg = "silver";
        fg = "dark";
        break;
      case AffiliateTier.gold:
        bg = "gold";
        fg = "dark";
        break;
      default:
        break;
    }
    return (
        <Badge bg="" style={{ backgroundColor: bg }} text={fg}>
          {toTitleCase(tier)}
        </Badge>
    );
  }

  const getAffiliateTierTooltip = (tier: AffiliateTier, creditsEarned: number) => {
      switch (tier) {
        case AffiliateTier.normal:
          return "Normal tier. " + (affiliateConfig.tierConfigs[AffiliateTier.bronze].referralThreshold - creditsEarned) + " orders to reach Bronze tier.";
        case AffiliateTier.bronze:
          return "Bronze tier. " + (affiliateConfig.tierConfigs[AffiliateTier.silver].referralThreshold - creditsEarned) + " orders to reach Silver tier";
        case AffiliateTier.silver:
          return "Silver tier. " + (affiliateConfig.tierConfigs[AffiliateTier.gold].referralThreshold - creditsEarned) + " orders to reach Gold tier";
        case AffiliateTier.gold:
          return "Gold tier. Earning " + affiliateConfig.tierConfigs[AffiliateTier.gold].creditsPerOrder + " credits per order.";
        default:
          return "";
      }
    }
  return (
    (selectedAffiliate && <div className="">
        <Row className="mb-3">
            <Col>
                <h1 className="text-center">Affiliate Dashboard</h1>
            </Col>
        </Row>
        <Row className="mb-3 justify-content-center">
            <Col xl={3} lg={3} md={6} sm={12} xs={12} className="px-0 mb-2 mx-2 h-100">
                <HeroBlock
                    title="Contact"
                    lines={[
                        new HeroLine("Name",selectedAffiliate.name),
                        new HeroLine("Email",selectedAffiliate.email),
                        new HeroLine("Phone", formatPhoneNumber(selectedAffiliate.phone))
                    ]}
                  />
            </Col>
            <Col xl={4} lg={4} md={6} sm={12} xs={12} className="px-0 mb-2 mx-2 h-100">
                <HeroBlock
                    title="Affiliate Link"
                  >
                  <div className="rl-hero-text-bold text-center rl-hero-text-block">
                    <a href={getAbsoluteUrl(selectedAffiliate.affiliate_link)} target="_blank" rel="noopener noreferrer">
                        {getAbsoluteUrl(selectedAffiliate.affiliate_link)}
                    </a>
                    <CustomButton className="m-0 p-0 ms-2" title="Copy Link"
                      icon={<Copy className="m-0 p-0" />}
                      variant="muted"
                      size="sm"
                      onClick={() => handleLinkCopy(selectedAffiliate.affiliate_link)}
                    ></CustomButton>
                    <CustomButton className="m-0 p-0 ms-2" title="Edit Link"
                      icon={<PencilFill className="m-0 p-0" />}
                      variant="muted"
                      size="sm"
                      onClick={() => handleLinkEdit(selectedAffiliate)}
                    ></CustomButton>
                  </div>
                  <div className="rl-hero-text rl-hero-text-block">
                    <span>Click the link to view your affiliate page. Copy the link address and send it to 
                          your customers to start earning commissions.
                    </span>
                  </div>
                </HeroBlock>
            </Col>
            <Col xl={3} lg={3} md={6} sm={12} xs={12} className="px-0 mb-0 mx-2 h-100">
                <HeroBlock
                    title="Scorecard"
                    lines={
                      [
                        new HeroLine("Affiliate Tier",getAffiliateBadge(selectedAffiliate.affiliate_tier),getAffiliateTierTooltip(selectedAffiliate.affiliate_tier, selectedAffiliate.credits_earned)),
                        new HeroLine("Credits Earned",selectedAffiliate.credits_earned,"Total credits earned from referrals"),
                        new HeroLine("Credits Pending",selectedAffiliate.credits_pending,"Credits pending on order completion"),
                        new HeroLine("Credits Used",selectedAffiliate.credits_used,"Credits used for purchases"),
                        new HeroLine("Credit Balance",selectedAffiliate.credit_balance,"Current credit balance: earned - used",
                          [
                            new HeroButton(
                              () => {
                                setShowTransferModal(true);
                              },
                              () => selectedAffiliate.credit_balance > 0,
                              null,
                              "Transfer Credits",
                              "Send Affiliate Credits",
                              "warning"
                            )
                          ]
                        ),
                      ]
                    }
                  >
                </HeroBlock>
            </Col>
            {selectedAffiliate && <TransferCreditModal
              affiliate={selectedAffiliate}
              showTransferModal={showTransferModal}
              setShowTransferModal={setShowTransferModal}
            />}
        </Row>
        <Row className="mb-3">
            <Col xl={12} lg={12} md={12} sm={12} xs={12}>
                <AffiliateReferralList affiliate={affiliate} />
            </Col>
        </Row>
    </div>
  ));
}

export default AffiliateDashboardPage;