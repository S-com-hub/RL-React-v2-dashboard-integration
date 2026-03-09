import React, { Dispatch, forwardRef, useEffect, useState } from 'react'
import { Box, Typography } from '@mui/material';
import { Button, ButtonGroup, Col, Form, Row } from 'react-bootstrap';
import * as Yup from "yup";
import { useForm } from "react-hook-form";


import { yupResolver } from "@hookform/resolvers/yup";
import CustomButton from '../../../shared/components/Button/CustomButton';
import { PencilFill } from 'react-bootstrap-icons';
import { FormInputText } from '../../../shared/components/FormComponents/FormInputText';
import OrderService from '../../../api/order.service';
import { toast } from 'react-toastify';
import { toTitleCase } from '../../../utils/TitleCase';
import { useParams } from 'react-router-dom';
import { FormInputDropdown } from '../../../shared/components/FormComponents/FormInputDropdown';
import { mlsOptions } from '../../../constants/Consts';
import { getPhotosList } from '../../../redux/order/order.actions';
import { useDispatch } from 'react-redux';
const validationSchema = Yup.object().shape({
});

interface MLS {
    title: string;
    listing:any;
    mlsWorkflow:any;
    
  }
  
const MLS = forwardRef<HTMLDivElement, MLS>(({ title, listing,mlsWorkflow }, ref) => {
    const { id } = useParams();
    const dispatch: Dispatch<any> = useDispatch();
    const methods = useForm<any>({
        resolver: yupResolver(validationSchema),
    });
    const {
        handleSubmit,
        control,
        setValue,
        formState: { errors },
    } = methods;

    const [mlsFrom, setMlsFrom] = React.useState(false);
    const toggleMlsForm = (() => {

        setMlsFrom((v) => !v);
    });
    const [mlsWorkflowStep,setMlsWorkflowStep]=useState('');
    const [mlsWorkflowStepWorkflow,setMlsWorkflowStepWorkflow]=useState('');
    const [listingDetail, setListing] = React.useState(listing);
    const [mlsShow,setMlsShow]=useState(false);
    React.useEffect(() => {
        setListing(listing);
        setMlsWorkflowStep(mlsWorkflow?.listingWorkflowStep[mlsWorkflow?.listingWorkflowStep?.length - 1].workflowStep[0] .description )
    }, [listing]);

    React.useEffect(() => {
        if(mlsWorkflow?.listingWorkflowStep[mlsWorkflow?.listingWorkflowStep?.length - 1]?.workflowStep.length>0)
        {
            setMlsShow(true)
        }
        setMlsWorkflowStep(mlsWorkflow?.listingWorkflowStep[mlsWorkflow?.listingWorkflowStep?.length - 1]?.workflowStep[0]?.description )
        setMlsWorkflowStepWorkflow(mlsWorkflow?.listingWorkflowStep[mlsWorkflow?.listingWorkflowStep?.length - 1]?.workflowStep[0]?.workflow?.description )
    }, [mlsWorkflow]);

    useEffect(() => {
        setValue("mls_enter", listing?.mls_enter);
        setValue("mls_under_name", listing?.mls_under_name);
        setValue("mls_under_id", listing?.mls_under_id);
        setValue("mls_other_agent_username", listing?.mls_other_agent_username);
        setValue("mls_other_agent_password", listing?.mls_other_agent_password);
    }, [listing])
    const onSubmit = (data) => {
        OrderService.ListingUpdate(id, data).then(
            (response) => {
                toast.success(toTitleCase('Mls updated  successfully'));
                setListing(response?.data?.data)
                dispatch (getPhotosList(id));
                toggleMlsForm()
            }, (error) => {
                const message =
                    (error.response &&
                        error.response.data &&
                        error.response.data.message) ||
                    error.message ||
                    error.toString();
                toast.warning(toTitleCase(message));
            }
        )

    }
    return mlsShow && (
        <div className="accordion mb-3 rocket-ListAccordion add-extra-class" id="accordionExample" ref={ref}>
            <h2 className="accordion-header" id="headingOne">
                <button className="accordion-button btn btn-sm " type="button" style={{ backgroundColor: '#e8f5ff' }}>
                    <span>
                        {title}
                    </span>

                </button>
            </h2>
            <div className="accordion-item">
                <div className="accordion-collapse" aria-labelledby="headingOne" data-bs-parent="#accordionExample">
                    {!mlsFrom && <div className="accordion-body ">
                       
                        <Row className="padding-xy mb-3 ">
                            <Col md={2}>
                                <Typography >MLS Type : <strong>{listingDetail?.mls_enter}</strong>  </Typography>
                            </Col>
                            <Col md={2}>
                                <Typography>MLS Co-Lister : <strong>{listingDetail?.mls_under_name} </strong> </Typography>
                            </Col>
                            <Col md={2}>
                                <Typography>MLS Co-Lister Id : <strong>{listingDetail?.mls_under_id} </strong> </Typography>
                            </Col>
                            <Col md={2}>
                                <Typography>MLS User Name : <strong> {listingDetail?.mls_under_name}  </strong> </Typography>
                            </Col>
                            
                            <Col md={4} className="d-flex justify-content-end">
                             {/* <ButtonGroup className='listing-detail-btn ' > */}
                             <CustomButton
                                icon={<PencilFill />}
                                onClick={toggleMlsForm}

                            >Edit</CustomButton>
                        {/* </ButtonGroup> */}
                            </Col>
                        </Row>
                        <Row className="padding-xy mb-3">
                            <Col md={2}>
                                <Typography>MLS Password : <strong>{listingDetail?.mls_under_id}</strong>  </Typography>
                            </Col>
                            <Col md={2}>
                                <Typography>MLS Other Agent Username:<strong> {listingDetail?.mls_other_agent_username}</strong>  </Typography>
                            </Col>
                            <Col md={2}>
                                <Typography>MLS Other Agent Password : <strong>{listingDetail?.mls_other_agent_password}  </strong></Typography>
                            </Col>

                            <Col md={3}>
                                <Typography sx={{fontSize:'18px'}}>MLS Status : <span style={{color :'#1474be'}}>{ mlsWorkflowStepWorkflow +'  '+ mlsWorkflowStep}</span> </Typography>
                            </Col>
                            
                            
                        </Row>

                    </div>
                    }
                </div>

            </div>

            {mlsFrom && (
                <div className="accordion-body ">
                    <Form onSubmit={handleSubmit(onSubmit)}>
                        <Row>
                            <Col md={2} className='mls-drop-down' >
                                {/* <FormInputText
                                name="mls_enter"
                                control={control}
                                label="MLS Type"
                                placeholder="MLS Type "
                            /> */}

                                <FormInputDropdown
                                    name="mls_enter"
                                    showEndAdornment={false}
                                    control={control}
                                    label="MLS Type"
                                    options={mlsOptions}
                                    setValue={setValue}

                                />
                            </Col>

                            <Col md={2} >
                                <FormInputText
                                    name="mls_under_name"
                                    control={control}
                                    label="MLS Co-Lister"
                                    placeholder="MLS Co-Lister "
                                />
                            </Col>

                            <Col md={2} >
                                <FormInputText
                                    name="mls_under_id"
                                    control={control}
                                    label="MLS Co-Lister Id"
                                    placeholder="MLS Co-Lister Id "
                                />
                            </Col>

                            <Col md={2} >
                                <FormInputText
                                    name="mls_other_agent_username"
                                    control={control}
                                    label="MLS Other Agent Username"
                                    placeholder="MLS Other Agent Username "
                                />
                            </Col>

                            <Col md={2} >
                                <FormInputText
                                    name="mls_other_agent_password"
                                    control={control}
                                    label="MLS Other Agent Password"
                                    placeholder="MLS Other Agent Password "
                                />
                            </Col>
                        </Row>

                        <Row>
                            <Col md={1} >
                                <Button type="submit"  >Save</Button>
                            </Col>
                            <Col md={1} >
                                <Button onClick={toggleMlsForm}  >Cancel</Button>
                            </Col>
                        </Row>

                    </Form>
                </div>)
            }
        </div>
    )
}

)
MLS.defaultProps = {
  title: '',
  listing: [],
};

export default MLS;
