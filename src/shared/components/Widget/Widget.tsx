import * as React from "react";
import {Badge, Card, Col, ListGroup, Row} from "react-bootstrap";
import {paddingBox} from "html2canvas/dist/types/render/box-sizing";
import {paddingLeft} from "html2canvas/dist/types/css/property-descriptors/padding";

interface WidgetProps {
    widgetData: {
        textColor?: string;
        bgColor?: string;
        title?: string;
        description?: string;
        count?: number;
        border?: string;
        type: string;
        listData?: any;
        packageName?: string;
        packageTotal?: number;
    };
}

const Widget: React.FunctionComponent<WidgetProps> = ({widgetData}) => {
    const {
        textColor,
        bgColor,
        title,
        description,
        count,
        border,
        type,
        listData,
    } = widgetData;

    let widget;

    switch (type) {
        case "order-summary":
            widget = (
                <ListGroup as="ol" className="order-summary">
                    {listData.map((item: any, index: number) => {
                        return (
                            <ListGroup.Item
                                key={index}
                                as="li"
                                className="d-flex justify-content-between align-items-start"
                            >
                                <div className="ms-2 me-auto">{item.name}</div>
                                <span className="widget-summary-price">
                                    {" "}
                                    <span>$</span>
                                    {item.price}
                                </span>
                            </ListGroup.Item>
                        );
                    })}
                </ListGroup>
            );
            break;
        case "order-total":
            widget = (
                (listData.save > 0 ? (
                    <ListGroup as="ol" className="order-total">
                        <ListGroup.Item
                            as="li"
                            className="sum-price d-flex justify-content-between"
                        >
                            <p className="amount">
                                Sub-total: <span>$</span>
                                {listData.price}
                            </p>
                        </ListGroup.Item>
                        <ListGroup.Item
                            as="li"
                            className="sum-saving d-flex justify-content-between"
                        >
                            <p className="rl-saving-total">
                                Your Savings: <span>$</span>
                                {listData.save}
                            </p>
                        </ListGroup.Item>
                        <ListGroup.Item
                            as="li"
                            className="sum-title justify-content-between "
                        >
                            <Row className={'d-inline'} style={{marginLeft: 0, marginRight: 0}}>{listData.title}: <span>$</span>{listData.price - listData.save}</Row>
                        </ListGroup.Item>
                    </ListGroup>
                ) : (
                    <ListGroup as="ol" className="order-total">
                        <ListGroup.Item
                            as="li"
                            className="sum-title d-flex justify-content-between "
                        >
                            <Row>{listData.title}</Row>
                        </ListGroup.Item>
                        <ListGroup.Item
                            as="li"
                            className="sum-price d-flex justify-content-between"
                        >
                            <p className="amount">
                                <span>$</span>
                                {listData.price}
                            </p>
                        </ListGroup.Item>
                    </ListGroup>
                ))

            );
            break;
        case "admin-agent-packages":
            widget = (
                <>
                    <ListGroup as="ol" className="order-total">
                        {listData.map((item: any, index: number) => {
                            return (
                                <>
                                    <ListGroup.Item
                                        key={index}
                                        as="li"
                                        className="d-flex justify-content-between align-items-start"
                                    >
                                        <div className="ms-2 me-auto">{item.packageName}</div>
                                        <span className="widget-summary-price">
                      <span>$</span>
                                            {item.item}
                    </span>
                                    </ListGroup.Item>
                                </>
                            );
                        })}
                    </ListGroup>
                </>
            );
            break;
        default:
            widget = (
                <Row>
                    <Col md={8}>
                        <Card.Title>{title}</Card.Title>
                        <Card.Text>{description}</Card.Text>
                    </Col>
                    <Col md={4}>
                        <Card.Subtitle className={textColor}>{count}</Card.Subtitle>
                    </Col>
                </Row>
            );
            break;
    }
    return (
        <Card className={`${bgColor} ${textColor}`}>
            <Card.Body>{widget}</Card.Body>
        </Card>
    );
};

export default Widget;
