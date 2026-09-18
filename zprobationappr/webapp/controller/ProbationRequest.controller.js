sap.ui.define([
    "mahabank/fiori/zmssprobation/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "sap/ui/unified/FileUploaderParameter"
],
    function (BaseController, JSONModel, Filter, MessageBox, MessageToast, UploadCollectionParameter, FileUploaderParameter) {
        "use strict";

        // Global Variables
        var that,
            iOriginalPageBusyDelay,
            oBackEndModel,
            oViewModel,
            oHeaderModel,
            oEmployeeInfoModel,
            oSelfEvaluationModel,
            oProbationModel,
            oParameterMarksModel,
            iLoginPernr,
            iPernr,
            sRequestId,
            oParameters = {},
            sHTTPMethod,
            sUrl,
            sActiveScreenType,
            iRatingTableRowIndex,
            oTestSectionModel,
            ReviewingName,
            ReportingName,
            sAttachSection;
        // oRatingModel;

        return BaseController.extend("zprobationappr.controller.ProbationRequest", {

            /* =========================================================== */
            /* lifecycle methods                                           */
            /* =========================================================== */

            /**
             * Called when the main controller is instantiated.
             * @public
             */
            onInit: function () {
               
    // iOS-specific customization added on 25.9.2025 (Adi)
    var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

    if (isIOS) {
        var oToolbar = this.byId("bar");
        if (oToolbar) {
            oToolbar.removeAllContentRight();

            var oModel = this.getView().getModel("requestView");


            var sButtonText = "Action";
            var bVisible = true;

            if (oModel) {
                sButtonText = oModel.getProperty("/footer/buttonText") || sButtonText;
                bVisible = oModel.getProperty("/footer/buttonVisible");
            }

            var oHBox = new sap.m.HBox({
                justifyContent: "Center",
                width: "100%",
                items: [
                    new sap.m.Button({
                        text: sButtonText,
                        type: "Accept",
                        visible: bVisible,
                        press: this.onPressActionButton.bind(this),
                        layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                        class: "sapUiSizeCompact"
                    })
                ]
            });

            oToolbar.addContentRight(oHBox);
        }
    }

                this.getOwnerComponent().getRouter().getRoute('Request').attachPatternMatched(this._onObjectMatched, this);
            },

            /* =========================================================== */
            /* begin: internal methods                                     */
            /* =========================================================== */

            /**
             * Binds the view to the object path and expands the aggregated line items.
             * @function
             * @param {sap.ui.base.Event} oEvent pattern match event in route 'Request'
             * @private
             */
            _onObjectMatched: async function (oEvent) {

                try {
                    // Referencing this object to that global object varaible
                    that = this;
                    

                    let sLoginUserId = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    if (sLoginUserId !== 'DEFAULT_USER') {
                        iLoginPernr = Number(sLoginUserId.substr(1, sLoginUserId.length));
                    } else {
                        // iLoginPernr = 22924;
                        // iLoginPernr = 15440;
                        // iLoginPernr = 30840;
                        // iLoginPernr = 21773;
                        // iLoginPernr = 21399;
                        // iLoginPernr = 25904;
                    }

                    iOriginalPageBusyDelay = this.byId("page").getBusyIndicatorDelay();

                    // Model used to manipulate control states
                    oViewModel = new JSONModel({
                        busyPage: true,
                        delayPage: 0,
                        personalInfo: {},
                        assignments: {},
                        training: {},
                        leave: {},
                        qualification: {},
                        jobs: {},
                        selfEvaluation: {},
                        empRatingSection: {},
                        reporting: {},
                        reviewing: {},
                        accepting: {},
                        actionBtnEnabled: false,
                        actionBtnVisible: false,
                        rating: {
                            visibleReporting: true,
                            visibleReviewing: false,
                            visibleAccepting: false,
                            editReporting: false,
                            editReviewing: false,
                            editAccepting: false,
                            uploadEnabled: true,
                            uploadButtonInvisible: false,
                            visibleUploadForm: true,
                            visibleUploadFormBtn: false,
                            visibleUploadSign: false,
                            visibleUploadSignBtn: false,
                            visibleUploadSignAuthorityName: false,
                            visibleUploadSignAuthorityZone: false
                        },
                        footer: {
                            buttonVisible: false,
                            buttonText: "Forward"
                        }
                    });
                    this.setModel(oViewModel, "requestView");

                    // Model to bind data to Header and content of object page layout
                    oHeaderModel = new JSONModel({});
                    this.setModel(oHeaderModel, "headerData");

                    oParameterMarksModel = new JSONModel([]);
                    that.setModel(oParameterMarksModel, "parameterMarksData");

                    oEmployeeInfoModel = new JSONModel({
                        personalInfo: {},
                        assignments: [],
                        training: [],
                        qualifications: [],
                        leave: [],
                        jobs: [],
                        rating: []
                    });
                    that.setModel(oEmployeeInfoModel, "employeeInfoData");

                    oSelfEvaluationModel = new JSONModel({});
                    that.setModel(oSelfEvaluationModel, "selfEvaluationData");

                    oProbationModel = new JSONModel({});
                    that.setModel(oProbationModel, "probationData");

                    oTestSectionModel = new JSONModel([]);
                    that.setModel(oTestSectionModel, "testSectionData");

                    // oRatingModel = new JSONModel({});
                    // oRatingModel.setData([{
                    //     "ParameterCode": "",
                    //     "ParameterText": "",
                    //     "RatingReportAuthority": "",
                    //     "RatingReviewAuthority": "",
                    //     "RatingAcceptAuthority": ""
                    // }]);


                    //Get Backend OData Model for CURD Calls
                    oBackEndModel = that.getOwnerComponent().getModel();

                    sRequestId = oEvent.getParameter('arguments').RequestId,
                        iPernr = Number(oEvent.getParameter('arguments').Pernr);

                    await that.fnCallHeader(iPernr, "Approver-ReqeustorDetail");
                    that.fnCallEmployeeInfo(iPernr);
                    that.fnCallSelfEvaluation(iPernr, sRequestId, 'RequestorDisplay');
                    that.fnCallProbationRequestDetials(iPernr, sRequestId);

                } catch (error) {
                    oViewModel.setProperty("/busyPage", false);
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }
            },

            // /**
            //  * OData CRUD Operations method
            //  * @function
            //  * @param {String} type http methods - 'get', 'post', 'put', 'delete'
            //  * @param {String} url http call OData URI
            //  * @param {sap.ui.model.json.JSONModel} data post call payload
            //  * @param {Structure} parameters odata uri parameters like expand, filters
            //  * @private
            //  */
            // _oData: function (type, url, data, parameters) {
            //     var promise = new Promise(function (resolve, reject) {
            //         var params = {};
            //         if (parameters) {
            //             params = parameters;
            //         }
            //         params.success = function (result, response) {
            //             resolve({
            //                 data: result,
            //                 response: response
            //             });
            //         };
            //         params.error = function (error) {
            //             reject(error);
            //         };
            //         switch (type) {
            //             case 'get':
            //                 oBackEndModel.read(url, params);
            //                 break;
            //             case 'post':
            //                 oBackEndModel.setUseBatch(false);
            //                 oBackEndModel.create(url, data, params );
            //                 break;
            //             case 'put':
            //                 oBackEndModel.setUseBatch(false);
            //                 oBackEndModel.update(url, data, params );
            //                 break;
            //             case 'delete':
            //                 oBackEndModel.delete(url, params );
            //                 break;
            //             default:
            //                 // Error - Only 'get', 'post', 'put', 'delete' HTTP Methods are implemented
            //                 break;
            //         }
            //     });
            //     return promise;
            // },

            /**
             * Header Data BackEnd get request
             * @function
             * @async
             * @param {Number} iParamPernr Personnel Number
             * @param {String} sParamScreenType Screen Type for Validations
             * @public 
             */
            fnCallHeader: async function (iParamPernr, sParamScreenType) {
                try {
                    oParameters = {};
                    sUrl = "/EmployeeInfoSet(Pernr=" + iParamPernr + ",Screen='" + sParamScreenType + "')";
                    let oHeraderResponse = await that.oData(oBackEndModel, 'get', sUrl, false, oParameters);
                    oHeaderModel.setData(oHeraderResponse.data);
                    oViewModel.setProperty("/delayPage", iOriginalPageBusyDelay);
                    oViewModel.setProperty("/busyPage", false);

                } catch (error) {
                    // oViewModel.getProperty("/busyPage") ? oViewModel.setProperty("/busyPage", false) : false ;
                    // oViewModel.getProperty("/busySectionSelfEvaluation") ? oViewModel.setProperty("/busySectionSelfEvaluation", false) : false ;
                    oViewModel.setProperty("/busyPage", false);
                    oViewModel.setProperty("/busySectionSelfEvaluation", false);
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }
            },

            /**
             * Employee Information Section - OData 'get' requests
             * @function
             * @param {Number} iParamPernr Personnel Number
             * @public 
             */
            fnCallEmployeeInfo: function (iParamPernr) {
                that.fnCallPersonalInfo(iParamPernr);
                that.fnCallAssignments(iParamPernr);
                that.fnCallTraining(iParamPernr);
                that.fnCallLeave(iParamPernr);
                that.fnCallQualification(iParamPernr);
                that.fnCallJobs(iParamPernr);
            },

            /**
             * Personal Infomation SubSection = OData 'get' request
             * @function
             * @async
             * @param {Number} iParamPernr Personnel Number
             * @public 
             */
            fnCallPersonalInfo: async function (iParamPernr) {
                let iOriginalPersonalInfoFormBusyDelay = that.byId("EmployeePersonalInfo").getBusyIndicatorDelay();

                oViewModel.setProperty("/personalInfo/busy", true);
                oViewModel.setProperty("/personalInfo/delay", 0);
                try {
                    oParameters = {};
                    sHTTPMethod = 'get';
                    sUrl = "/PersonalInfoSet(Pernr=" + iParamPernr + ")";
                    let oPersonalInfoResponse = await that.oData(oBackEndModel, sHTTPMethod, sUrl, false, oParameters);
                    // console.log(oPersonalInfoResponse);
                    oEmployeeInfoModel.setProperty("/personalInfo", oPersonalInfoResponse.data);
                    oViewModel.setProperty("/personalInfo/delay", iOriginalPersonalInfoFormBusyDelay);
                    oViewModel.setProperty("/personalInfo/busy", false);

                } catch (error) {
                    oViewModel.setProperty("/personalInfo/delay", iOriginalPersonalInfoFormBusyDelay);
                    oViewModel.setProperty("/personalInfo/busy", false);
                    // oViewModel.getProperty("/busyPage") ? oViewModel.setProperty("/busyPage", false) : false ;
                    // oViewModel.getProperty("/busySectionSelfEvaluation") ? oViewModel.setProperty("/busySectionSelfEvaluation", false) : false ;
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }

            },

            /**
             * Previous Assignments SubSection = OData 'get' request
             * @function
             * @async
             * @param {Number} iParamPernr Personnel Number
             * @public 
             */
            fnCallAssignments: async function (iParamPernr) {
                let iOriginalAssignmentDetailsBusyDelay = that.byId("EmployeeAssignmentDetails").getBusyIndicatorDelay();

                oViewModel.setProperty("/assignments/busy", true);
                oViewModel.setProperty("/assignments/delay", 0);
                try {
                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iParamPernr));
                    oParameters = {};
                    oParameters.filters = aFilters;
                    sHTTPMethod = 'get';
                    sUrl = "/AssignmentSet()";
                    let oAssignmentsResponse = await that.oData(oBackEndModel, sHTTPMethod, sUrl, false, oParameters);
                    // console.log(oAssignmentsResponse);
                    oEmployeeInfoModel.setProperty("/assignments", oAssignmentsResponse.data);
                    oViewModel.setProperty("/assignments/delay", iOriginalAssignmentDetailsBusyDelay);
                    oViewModel.setProperty("/assignments/busy", false);

                } catch (error) {
                    oViewModel.setProperty("/assignments/busy", false);
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }
            },

            /**
             * Training Details SubSection = OData 'get' request
             * @function
             * @async
             * @param {Number} iParamPernr Personnel Number
             * @public 
             */
            fnCallTraining: async function (iParamPernr) {
                let iOriginalTrainingDetailsBusyDelay = that.byId("EmployeeTrainingDetails").getBusyIndicatorDelay();
                oViewModel.setProperty("/training/busy", true);
                oViewModel.setProperty("/training/delay", 0);
                try {
                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iParamPernr));
                    oParameters = {};
                    oParameters.filters = aFilters;
                    sHTTPMethod = 'get';
                    sUrl = "/TrainingSet()";
                    let oTrainingResponse = await that.oData(oBackEndModel, sHTTPMethod, sUrl, false, oParameters);
                    // console.log(oTrainingResponse);
                    oEmployeeInfoModel.setProperty("/training", oTrainingResponse.data);
                    oViewModel.setProperty("/training/delay", iOriginalTrainingDetailsBusyDelay);
                    oViewModel.setProperty("/training/busy", false);

                } catch (error) {
                    oViewModel.setProperty("/training/delay", iOriginalTrainingDetailsBusyDelay);
                    oViewModel.setProperty("/training/busy", false);
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }
            },

            /**
             * Leave Details SubSection = OData 'get' request
             * @function
             * @async
             * @param {Number} iParamPernr Personnel Number
             * @public 
             */
            fnCallLeave: async function (iParamPernr) {
                let iOriginalLeaveDetailsBusyDelay = that.byId("EmployeeLeaveDetails").getBusyIndicatorDelay();
                oViewModel.setProperty("/leave/busy", true);
                oViewModel.setProperty("/leave/delay", 0);
                try {
                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iParamPernr));
                    oParameters = {};
                    oParameters.filters = aFilters;
                    sHTTPMethod = 'get';
                    sUrl = "/LeaveSet()";
                    let oLeaveResponse = await that.oData(oBackEndModel, sHTTPMethod, sUrl, false, oParameters);
                    // console.log(oLeaveResponse);
                    oEmployeeInfoModel.setProperty("/leaves", oLeaveResponse.data);
                    oViewModel.setProperty("/leave/delay", iOriginalLeaveDetailsBusyDelay);
                    oViewModel.setProperty("/leave/busy", false);

                } catch (error) {
                    oViewModel.setProperty("/leave/delay", iOriginalLeaveDetailsBusyDelay);
                    oViewModel.setProperty("/leave/busy", false);
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }
            },

            /**
             * Qualification SubSection = OData 'get' request
             * @function
             * @async
             * @param {Number} iParamPernr Personnel Number
             * @public 
             */
            fnCallQualification: async function (iParamPernr) {
                let iOriginalQualificationDetailsBusyDelay = that.byId("EmployeeQualificationDetails").getBusyIndicatorDelay();
                oViewModel.setProperty("/qualification/busy", true);
                oViewModel.setProperty("/qualification/delay", 0);
                try {
                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iParamPernr));
                    oParameters = {};
                    oParameters.filters = aFilters;
                    sHTTPMethod = 'get';
                    sUrl = "/QualificationSet()";
                    let oQualificationResponse = await that.oData(oBackEndModel, sHTTPMethod, sUrl, false, oParameters);
                    // console.log(oQualificationResponse);
                    oQualificationResponse.data.results = oQualificationResponse.data.results.map(oQualificationItem => {
                        oQualificationItem.SpecialisationDetails = (oQualificationItem.Sltp2 !== '00000') ?
                            oQualificationItem.Sltp1Text + "(" + oQualificationItem.Sltp1 + "), " + oQualificationItem.Sltp2Text + "(" + oQualificationItem.Sltp2 + ")" :
                            (oQualificationItem.Sltp1 !== '00000') ? oQualificationItem.Sltp1Text + "(" + oQualificationItem.Sltp1 + ")" : '';

                        return oQualificationItem;
                    });
                    oEmployeeInfoModel.setProperty("/qualifications", oQualificationResponse.data);
                    oViewModel.setProperty("/qualification/delay", iOriginalQualificationDetailsBusyDelay);
                    oViewModel.setProperty("/qualification/busy", false);

                } catch (error) {
                    oViewModel.setProperty("/qualification/delay", iOriginalQualificationDetailsBusyDelay);
                    oViewModel.setProperty("/qualification/busy", false);
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }
            },

            /**
             * Job Details SubSection = OData 'get' request
             * @function
             * @async
             * @param {Number} iParamPernr Personnel Number
             * @public 
             */
            fnCallJobs: async function (iParamPernr) {
                let iOriginalJobDetailsBusyDelay = that.byId("EmployeeJobDetails").getBusyIndicatorDelay();
                oViewModel.setProperty("/jobs/busy", true);
                oViewModel.setProperty("/jobs/delay", 0);
                try {
                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iParamPernr));
                    oParameters = {};
                    oParameters.filters = aFilters;
                    sHTTPMethod = 'get';
                    sUrl = "/JobSet()";
                    let oJobsResponse = await that.oData(oBackEndModel, sHTTPMethod, sUrl, false, oParameters);
                    // console.log(oJobsResponse);
                    oEmployeeInfoModel.setProperty("/jobs", oJobsResponse.data);
                    oViewModel.setProperty("/jobs/delay", iOriginalJobDetailsBusyDelay);
                    oViewModel.setProperty("/jobs/busy", false);

                } catch (error) {
                    oViewModel.setProperty("/jobs/delay", iOriginalJobDetailsBusyDelay);
                    oViewModel.setProperty("/jobs/busy", false);
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }
            },

            // fnCallAttachments: async function (iParamPernr, sParamRequestId) {
            //     try {
            //         var aFilters = [];
            //         aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iParamPernr));
            //         aFilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, sParamRequestId));
            //         oParameters = {};
            //         oParameters.filters = aFilters;
            //         sHTTPMethod = 'get';
            //         sUrl = "/AttachmentSet()";
            //         let oAttachmentResponse = await that.oData(oBackEndModel, sHTTPMethod, sUrl, false, oParameters);

            //     } catch(error) {

            //     }
            // },

            /**
             * Employee Self Evaluation Section Form OData 'get' call
             * @function
             * @async
             * @param {Number} iParamPernr Personnel Number
             * @param {String} sParamRequestId Request ID
             * @param {String} sParamScreenType Screen Type for Validations
             * @public 
             */
            fnCallSelfEvaluation: async function (iParamPernr, sParamRequestId, sParamScreenType) {
                try {
                    let iOriginalSelfEvalSubSectionBusyDelay = that.byId("ObjectPageSubSectionSelfEvaluation").getBusyIndicatorDelay();
                    oViewModel.setProperty("/selfEvaluation/delay", 0);
                    oViewModel.setProperty("/selfEvaluation/busy", true);
                    sUrl = "/ProbationEvaluationSet(Pernr=" + iParamPernr + ",RequestId='" + sParamRequestId + "',Screen='" + sParamScreenType + "')";
                    oParameters = {
                        urlParameters: {
                            "$expand": "Attachments"
                        },
                    };
                    let oSelfEvalResponse = await that.oData(oBackEndModel, 'get', sUrl, false, oParameters);
                    // console.log(oSelfEvalResponse)
                    if (oSelfEvalResponse.data.ErrorMessage !== '') {
                        oSelfEvaluationModel.setData();
                        MessageBox.error(oSelfEvalResponse.data.ErrorMessage);
                    } else {
                        oSelfEvalResponse.data.Attachments.results = oSelfEvalResponse.data.Attachments.results.filter(
                            oAttachmentItem => oAttachmentItem.AttachSection === 'Self Evaluation'
                        );
                        oSelfEvaluationModel.setData(oSelfEvalResponse.data);
                    }
                    oViewModel.setProperty("/selfEvaluation/delay", iOriginalSelfEvalSubSectionBusyDelay);
                    oViewModel.setProperty("/selfEvaluation/busy", false);

                } catch (error) {
                    oViewModel.setProperty("/selfEvaluation/delay", iOriginalSelfEvalSubSectionBusyDelay);
                    oViewModel.setProperty("/selfEvaluation/busy", false);
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }
            },

            /**
             * Employee Rating Section OData 'get' call
             * @function
             * @async
             * @param {Number} iParamPernr Personnel Number
             * @param {String} sParamRequestId Request ID
             * @public
             */
            fnCallProbationRequestDetials: async function (iParamPernr, sParamRequestId) {
                oViewModel.setProperty("/rating/busy", true);
                oViewModel.setProperty("/rating/delay", 0);
                // oViewModel.setProperty("/empRatingSection/busy", true);
                // oViewModel.setProperty("/empRatingSection/delay", 0);
                // oViewModel.updateBindings();
                try {
                    // var aFilters = [];
                    // aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iParamPernr));
                    // aFilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, sRequestId));
                    oParameters = {
                        urlParameters: {
                            "$expand": "Attachments,Rating"
                        },
                    };
                    // oParameters.filters = aFilters;
                    sHTTPMethod = 'get';
                    sUrl = "/ProbationRequestSet(Pernr=" + iParamPernr + ",RequestId='" + sParamRequestId + "')";
                    let oProbationRequestDetailsResponse = await that.oData(oBackEndModel, sHTTPMethod, sUrl, false, oParameters);
                    // console.log(oProbationRequestDetailsResponse);
                    oViewModel.setProperty("/rating/visibleRowCount", oProbationRequestDetailsResponse.data.Rating.results.length);
                    switch (iLoginPernr) {
                        case oProbationRequestDetailsResponse.data.ReportingPernr:
                            oProbationRequestDetailsResponse.data.Attachments.results = oProbationRequestDetailsResponse.data.Attachments.results.filter(
                                oProbationRequestAttachmentItem => oProbationRequestAttachmentItem.AttachSection === "Reporting Authority"
                            );
                            if (oProbationRequestDetailsResponse.data.ReportingStatus === 'InProgress') {
                                sActiveScreenType = 'Reporting Authority';
                                oViewModel.setProperty("/rating/editReporting", true);
                                oViewModel.setProperty("/footer/buttonVisible", true);
                            } else {
                                oViewModel.setProperty("/rating/uploadButtonInvisible", true);
                                oViewModel.setProperty("/rating/uploadEnabled", false);
                            }
                            break;
                        case oProbationRequestDetailsResponse.data.ReviewingPernr:
                            oProbationRequestDetailsResponse.data.Attachments.results = oProbationRequestDetailsResponse.data.Attachments.results.filter(
                                oProbationRequestAttachmentItem => (oProbationRequestAttachmentItem.AttachSection === "Reporting Authority") ||
                                    (oProbationRequestAttachmentItem.AttachSection === "Reviewing Authority")
                            );
                            oViewModel.setProperty("/rating/visibleReviewing", true);
                            if (oProbationRequestDetailsResponse.data.ReviewingStatus === 'InProgress') {
                                sActiveScreenType = 'Reviewing Authority';
                                oViewModel.setProperty("/rating/editReviewing", true);
                                oViewModel.setProperty("/footer/buttonVisible", true);


                            } else {
                                oViewModel.setProperty("/rating/uploadButtonInvisible", true);
                                oViewModel.setProperty("/rating/uploadEnabled", false);
                            }
                            break;
                        case oProbationRequestDetailsResponse.data.AcceptingPernr:
                            oProbationRequestDetailsResponse.data.Attachments.results = oProbationRequestDetailsResponse.data.Attachments.results.filter(
                                oProbationRequestAttachmentItem => (oProbationRequestAttachmentItem.AttachSection === "Reporting Authority") ||
                                    (oProbationRequestAttachmentItem.AttachSection === "Reviewing Authority") ||
                                    (oProbationRequestAttachmentItem.AttachSection === "Accepting Authority")
                            );
                            oViewModel.setProperty("/rating/visibleReviewing", true);
                            oViewModel.setProperty("/rating/visibleAccepting", true);
                            if (oProbationRequestDetailsResponse.data.AcceptingStatus === 'InProgress') {
                                sActiveScreenType = 'Accepting Authority';
                                oViewModel.setProperty("/rating/editAccepting", true);
                                oViewModel.setProperty("/footer/buttonVisible", true);
                                oViewModel.setProperty("/footer/buttonText", 'Submit');
                            } else {
                                oViewModel.setProperty("/rating/uploadButtonInvisible", true);
                                oViewModel.setProperty("/rating/uploadEnabled", false);
                            }
                            break;
                        default:
                            break;
                    }

                    oProbationModel.setData(oProbationRequestDetailsResponse.data);
                    ReportingName = oProbationRequestDetailsResponse.data.ReportingName;
                    ReviewingName = oProbationRequestDetailsResponse.data.ReviewingName;
                   
                    that.byId("UploadCollectionRating").getItems().map(oAttachItemRatingbyId => {
                        let oBindinContext = oAttachItemRatingbyId.getBindingContext("probationData").getPath().split('/'),
                            sAttachItemRatingbyIdAttachSeciton = oProbationModel.getProperty("/Attachments/results")[oBindinContext[oBindinContext.length - 1]].AttachSection;
                        if (!(sAttachItemRatingbyIdAttachSeciton === sActiveScreenType) ||
                            sActiveScreenType === '' ||
                            sActiveScreenType === undefined) {
                            oAttachItemRatingbyId.setProperty("enableDelete", false)
                        }
                    });
                    that.getView().byId("idReportingName").setText(ReportingName);
                    that.getView().byId("idReviewingName").setText(ReviewingName);
                    oViewModel.setProperty("/rating/busy", false);    // TODO: reset to original busy indicator delay for page


                } catch (error) {
                    oViewModel.setProperty("/rating/busy", false);
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }
            },

            fnCallEmployeeRating: async function (iParamPernr) {
                oViewModel.setProperty("/rating/busy", true);
                oViewModel.setProperty("/rating/delay", 0);
                try {
                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iParamPernr));
                    // aFilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, sRequestId));
                    oParameters = {};
                    oParameters.filters = aFilters;
                    sHTTPMethod = 'get';
                    sUrl = "/ProbationRatingSet()";
                    let oRatingResponse = await that.oData(oBackEndModel, sHTTPMethod, sUrl, false, oParameters);
                    // console.log(oRatingResponse);
                    oProbationModel.setProperty("/Rating", oRatingResponse.data);
                    oViewModel.setProperty("/rating/busy", false);    // TODO: reset to original busy indicator delay for page

                } catch (error) {
                    oViewModel.setProperty("/rating/busy", false);
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }
            },

            /* =========================================================== */
            /* event handlers                                              */
            /* =========================================================== */

            /**
             * On click of the subsection - View is refreshed with updated data
             * @param {object} oEvent an event containing object page SubSection container
             * @private
             */
            onChangeSection: function (oEvent) {
                if (oEvent.getParameters().section.getProperty("title") === 'Employee Information') {
                    switch (oEvent.getParameters().subSection.getProperty("title")) {
                        case 'Personal Information':
                            that.fnCallPersonalInfo(iPernr);
                            break;
                        case 'Previous Assignment Details':
                            that.fnCallAssignments(iPernr);
                            break;
                        case 'Training Details':
                            that.fnCallTraining(iPernr);
                            break;
                        case 'Leave Details':
                            that.fnCallLeave(iPernr);
                            break;
                        case 'Qualification Details':
                            that.fnCallQualification(iPernr);
                            break;
                        case 'Job Details':
                            that.fnCallJobs(iPernr);
                            break;
                        default:
                            that.fnCallEmployeeInfo(iPernr);
                            break;
                    }
                }
            },

            onParameterMarks: async function (oEvent) {
                oViewModel.setProperty("/parameterMark/busy", true);
                oViewModel.setProperty("/parameterMark/delay", 0);
                try {
                    let sRowID = oEvent.getSource().oParent.sId.split('-')[oEvent.getSource().oParent.sId.split('-').length - 1];
                    iRatingTableRowIndex = Number(sRowID.slice(3));
                    // iRatingTableRowIndex = oEvent.getSource().oParent.sId.charAt(oEvent.getSource().oParent.sId.length - 1);
                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, 'PARAMETER_MARKS'));
                    aFilters.push(new sap.ui.model.Filter("Filter1", sap.ui.model.FilterOperator.EQ, iPernr));
                    aFilters.push(new sap.ui.model.Filter(
                        "Filter2",
                        sap.ui.model.FilterOperator.EQ,
                        oProbationModel.getProperty("/Rating/results/")[iRatingTableRowIndex].ParameterCode
                        // oProbationModel.getProperty("/Rating/results/")[oEvent.getSource().oParent.sId.charAt(oEvent.getSource().oParent.sId.length - 1)].ParameterCode
                    ));

                    oParameters = {};
                    oParameters.filters = aFilters;
                    sHTTPMethod = 'get';
                    sUrl = "/ValueHelpSet()";
                    let oParameterMarksResponse = await that.oData(oBackEndModel, sHTTPMethod, sUrl, false, oParameters);
                    // console.log(oParameterMarksResponse);
                    oParameterMarksModel.setData(oParameterMarksResponse.data);

                    if (!this.valueHlepParameterMark) {
                        this.valueHlepParameterMark = new sap.m.SelectDialog({
                            title: 'Parameter Marks Selection',
                            contentHeight: '30%',
                            contentWidth: '30%',
                            confirm: function (oEvent) {
                                switch (sActiveScreenType) {
                                    case 'Reporting Authority':
                                        oProbationModel.getProperty("/Rating/results/")[iRatingTableRowIndex].RatingReportAuthority = Number(oEvent.getParameters().selectedItem.getProperty("label"));
                                        let nReportingRatingTotal = 0;
                                        oProbationModel.getProperty("/Rating/results/").map(
                                            oRatingItem => nReportingRatingTotal = nReportingRatingTotal + Number(oRatingItem.RatingReportAuthority)
                                        );
                                        oProbationModel.setProperty("/ReportingMarks", nReportingRatingTotal.toString());
                                        break;
                                    case 'Reviewing Authority':
                                        oProbationModel.getProperty("/Rating/results/")[iRatingTableRowIndex].RatingReviewAuthority = Number(oEvent.getParameters().selectedItem.getProperty("label"));
                                        let nReviewingRatingTotal = 0;
                                        oProbationModel.getProperty("/Rating/results/").map(
                                            oRatingItem => nReviewingRatingTotal = nReviewingRatingTotal + Number(oRatingItem.RatingReviewAuthority)
                                        );
                                        oProbationModel.setProperty("/ReviewingMarks", nReviewingRatingTotal.toString());
                                        break;
                                    // case 'Accepting Authority':
                                    //     oProbationModel.getProperty("/Rating/results/")[iRatingTableRowIndex].RatingAcceptAuthority = Number(oEvent.getParameters().selectedItem.getProperty("label"));
                                    //     let nAcceptingRatingTotal = 0;
                                    //     oProbationModel.getProperty("/Rating/results/").map(
                                    //         oRatingItem => nAcceptingRatingTotal = nAcceptingRatingTotal + Number(oRatingItem.RatingAcceptAuthority)
                                    //     );
                                    //     oProbationModel.setProperty("/AcceptingMarks", nAcceptingRatingTotal.toString());
                                    //     break;
                                    default:
                                        break;
                                }

                                oProbationModel.refresh();
                                oProbationModel.updateBindings();
                            },
                            items: {
                                path: 'parameterMarksData>/results/',
                                template: new sap.m.DisplayListItem({
                                    label: '{parameterMarksData>Key}',
                                    value: '{parameterMarksData>Value}',
                                    type: 'Active'
                                })
                            }
                        });

                        this.getView().addDependent(this.valueHlepParameterMark);
                    }

                    this.valueHlepParameterMark.open();

                    oViewModel.setProperty("/parameterMark/busy", false);    // TODO: reset to original busy indicator delay for page

                } catch (error) {
                    oViewModel.setProperty("/rating/busy", false);
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }
            },

            getGroupHeader: function (oGroup) {
                // let sAttachSectionTitle;
                // switch (oGroup.key) {
                //     case "Reporting Authority":
                //         sAttachSectionTitle = oGroup.key + " (" + oProbationModel.getProperty("/ReportingPernr") + ")";
                //         break;
                //     case "Reviewing Authority":
                //         sAttachSectionTitle = oGroup.key + " (" + oProbationModel.getProperty("/ReviewingPernr") + ")";
                //         break;
                //     case "Accepting Authority":
                //         sAttachSectionTitle = oGroup.key + " (" + oProbationModel.getProperty("/AcceptingPernr") + ")";
                //         break;
                //     default:
                //         break;
                // }

                // return new sap.m.GroupHeaderListItem({
                //     title: sAttachSectionTitle,
                //     upperCase: false
                // });
            },

            fnValidateMandat: function () {
                var ValidateFlag = false,
                    sMandatErrorDetails,
                    sMandatRatingTableProperty,
                    sMandatErrorMessage = "Please enter all mandatory fields to " + oViewModel.getProperty("/footer/buttonText") + " the request: ",
                    oMandatProperties = {};

                switch (sActiveScreenType) {
                    case 'Reporting Authority':
                        sMandatRatingTableProperty = "RatingReportAuthority";
                        oMandatProperties = [
                            {
                                property: "/ReportingComment",
                                text: "Reporting Comment"
                            },
                            {
                                property: "/ReportingJudgement",
                                text: "Recommendation"
                            }
                        ];
                        break;
                    case 'Reviewing Authority':
                        sMandatRatingTableProperty = "RatingReviewAuthority";
                        oMandatProperties = [
                            {
                                property: "/ReviewingComment",
                                text: "Reviewing Comment"
                            },
                            {
                                property: "/ReviewingJudgement",
                                text: "Recommendation"
                            }
                        ];
                        break;
                    case 'Accepting Authority':
                        // sMandatRatingTableProperty = "RatingAcceptAuthority";
                        oMandatProperties = [
                            // {
                            //     property: "/AcceptingComment",
                            //     text: "ReportingJudgement"
                            // },
                            {
                                property: "/AcceptingJudgement",
                                text: "Final Recommendation"
                            }
                        ];
                        break;
                    default:
                        break;
                }

                oMandatProperties.map(oMandatProperty => {
                    if (oProbationModel.getProperty(oMandatProperty.property) == "") {
                        if (sMandatErrorDetails == undefined || sMandatErrorDetails == "") {
                            sMandatErrorDetails = " <li> " + oMandatProperty.text + " </li> ";
                        } else {
                            sMandatErrorDetails = sMandatErrorDetails + " <li> " + oMandatProperty.text + " </li> ";
                        }
                        ValidateFlag = true;
                    }
                });

                oProbationModel.getProperty("/Rating/results").map(oRatingItem => {
                    if (oRatingItem[sMandatRatingTableProperty] == 0) {
                        if (sMandatErrorDetails == undefined || sMandatErrorDetails == "") {
                            sMandatErrorDetails = " <li> Rating (Marks) - " + oRatingItem.ParameterText + " </li> ";
                        } else {
                            sMandatErrorDetails = sMandatErrorDetails + " <li> Rating (Marks) - " + oRatingItem.ParameterText + " </li> ";
                        }
                        ValidateFlag = true;
                    }
                });

                if (ValidateFlag === true) {
                    sap.m.MessageBox.error(sMandatErrorMessage, {
                        title: "Error",
                        details: '<p><strong></strong></p>\n' +
                            '<ul>' + sMandatErrorDetails +
                            '</ul>',
                    });
                    return true;
                } else {
                    return false;
                }
            },

            onPressActionButton: function () {
                debugger;
                // Show Busy Indicatior
                oViewModel.setProperty("/busyPage", true);

                // Check Mandatory Input Validations
                if (that.fnValidateMandat()) {
                    oViewModel.setProperty("/busyPage", false);
                    return;
                }

                // Build Payload for Probation Approver Action button
                let oPayloadProbation = oProbationModel.getData();

                // console.log(oPayloadProbation);

                let oAttachmentsbyId = that.getView().byId("UploadCollectionRating").getItems();
                // Attachments
                oPayloadProbation.Attachments.results = oPayloadProbation.Attachments.results.filter(
                    oAttachItembyModel => oAttachmentsbyId.some(oAttachItembyId => oAttachItembyId.mProperties.fileName === oAttachItembyModel.FileName)
                );

                let sActiveScreenRecommendationProperty;
                switch (sActiveScreenType) {
                    case 'Reporting Authority':
                        sActiveScreenRecommendationProperty = "/ReportingJudgement";
                        break;
                    case 'Reviewing Authority':
                        sActiveScreenRecommendationProperty = "/ReviewingJudgement";
                        break;
                    case 'Accepting Authority':
                        sActiveScreenRecommendationProperty = "/AcceptingJudgement";
                        break;
                    default:
                        break;
                }
                let sConfimMessage;
                if (oProbationModel.getProperty(sActiveScreenRecommendationProperty) === 'Confirmation') {
                    sConfimMessage = 'The employee is marked for CONFIRMATION. Are you sure you want to continue?';
                } else if (oProbationModel.getProperty(sActiveScreenRecommendationProperty) === 'Extend Probation') {
                    sConfimMessage = 'The employee is marked for PROBATION EXTENSION. Are you sure you want to continue?';
                } else if (oProbationModel.getProperty(sActiveScreenRecommendationProperty) === 'Unfit For Confirmation') {
                    sConfimMessage = 'The employee is marked as UNFIT FOR CONFIRMATION. Are you sure you want to continue? (If YES inform salary team immediately)';
                }

                MessageBox.confirm(sConfimMessage, {
                    actions: [MessageBox.Action.YES, MessageBox.Action.NO],
                    emphasizedAction: MessageBox.Action.YES,
                    onClose: async (oAction) => {
                        if (oAction === "YES") {
                            oViewModel.setProperty("/busyPage", true);
                            // that.fnPostSelfEvaluation(oPayloadProbation);
                            try {
                                oViewModel.setProperty("/busyPage", true);
                                sUrl = "/ProbationRequestSet";
                                oParameters = {};
                                let oSelfEvalPostCall = await that.oData(oBackEndModel, 'post', sUrl, oPayloadProbation, oParameters);
                                oViewModel.setProperty("/busyPage", false);
                                if (oSelfEvalPostCall.response.statusCode == "201") {
                                    MessageBox.success("Submitted Succesfully", {
                                        title: "Success",
                                        actions: [MessageBox.Action.OK],
                                        emphasizedAction: MessageBox.Action.OK,
                                        onClose: async function (oAction) {
                                            if (oAction === "OK") {
                                                that.getOwnerComponent().getRouter().navTo("RouteMain");
                                            }
                                        }
                                    });
                                } else {
                                    MessageBox.error("Error Occured at backend", {
                                        title: "Error",
                                    });
                                }

                            } catch (error) {
                                oViewModel.setProperty("/busyPage", false);
                                let sErrorMessage;
                                if (JSON.parse(error.responseText).error) {
                                    sErrorMessage = JSON.parse(error.responseText).error.message.value;
                                }
                                MessageBox.error(sErrorMessage, {
                                    title: "Error",
                                    actions: [MessageBox.Action.OK],
                                    emphasizedAction: MessageBox.Action.OK,
                                    onClose: async function (oAction) {
                                        if (oAction === "OK") {
                                            that.getOwnerComponent().getRouter().navTo("RouteMain");
                                        }
                                    }
                                });
                            }
                        }
                    }
                });
                oViewModel.setProperty("/busyPage", false);
            },

            onChangeFinalRecommendation: function (oEvent) {
                let sRecommendationSelectedKey = oEvent.getParameter('selectedItem').getProperty('key');
                if (sRecommendationSelectedKey === 'Confirmation') {
                    oViewModel.setProperty("/rating/visibleUploadSign", false);
                    // oViewModel.setProperty("/rating/visibleUploadSignBtn", true);
                    oViewModel.setProperty("/rating/visibleUploadSignAuthorityName", false);
                    oViewModel.setProperty("/rating/visibleUploadSignAuthorityZone", false);
                    oViewModel.setProperty("/rating/visibleUploadForm", true);
                    // oViewModel.setProperty("/rating/visibleUploadFormBtn", false);
                } else {
                    oViewModel.setProperty("/rating/visibleUploadSign", false);
                    // oViewModel.setProperty("/rating/visibleUploadSignBtn", false);
                    oViewModel.setProperty("/rating/visibleUploadSignAuthorityName", false);
                    oViewModel.setProperty("/rating/visibleUploadSignAuthorityZone", false);
                    oViewModel.setProperty("/rating/visibleUploadForm", true);
                    // oViewModel.setProperty("/rating/visibleUploadFormBtn", true);
                }
            },

            onPressNext: function () {
                this.getOwnerComponent().getRouter().navTo("Request");
                // this.getOwnerComponent().getRouter().navTo("EmpSelf");
                // this.getOwnerComponent().getRouter().navTo("EmpRating");
            },

            /**
             * On click Attachment item
             * @param {object} oEvent an event containing Line item object of Table
             * @private
             */
            onAttachItemOpen: function (oEvent) {
                let sMediaSrc = oEvent.getSource().getBindingContext("selfEvaluationData").getObject().__metadata.media_src;
                let sAttachmentURI = sMediaSrc.substring(sMediaSrc.indexOf("/sap/"), sMediaSrc.length);
                window.open(sAttachmentURI);
            },

            /**
             * On click Attachment item
             * @param {object} oEvent an event containing Line item object of Table
             * @private
             */
            onRatingAttachItemOpen: function (oEvent) {
                let sMediaSrc = oEvent.getSource().getBindingContext("probationData").getObject().__metadata.media_src;
                let sAttachmentURI = sMediaSrc.substring(sMediaSrc.indexOf("/sap/"), sMediaSrc.length);
                window.open(sAttachmentURI);
            },

            // /**
            //  * On click of Delete Attachment Item
            //  * @param {object} oEvent an event containing Line item object of Table
            //  * @private
            //  */
            // onDeleteFileItem: function (oEvent) {
            //     // var oModel = that.getView().getModel("oSelfEvaluationModel");
            //     if (oProbationModel.Attachments.results.length > 0) {
            //         for (var i = 0; i < oModel.oData.length; i++) {
            //             if (oProbationModel.Attachments.results[i].FileName == oEvent.getSource().getFileName()) {
            //                 oProbationModel.Attachments.results.splice(i, 1);
            //             }
            //         }
            //     }
            //     oProbationModel.refresh();
            //     oProbationModel.updateBindings();
            // },

            onFileDeleted: function (oEvent) {
                MessageToast.show("Event fileDeleted triggered");
            },

            onFilenameLengthExceed: function (oEvent) {
                MessageToast.show("Event filenameLengthExceed triggered");
            },

            onFileSizeExceed: function (oEvent) {
                MessageToast.show("Event fileSizeExceed triggered");
            },

            onTypeMissmatch: function (oEvent) {
                MessageToast.show("Event typeMissmatch triggered");
            },

            // Attachment Upload
            onAttachmentPress: function (oEvent) {

                oViewModel.setProperty("/busyPage", true);
                // var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];

                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                MessageToast.show("File Selected");

                sAttachSection = sActiveScreenType;
                // that = this;
                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    this.handleFileSelect(oEvent);
                } else {
                    //alert('The File APIs are not fully supported in this browser.');  
                }

            },

            handleFileSelect: async function (oEvent) {
                var j = 0;
                var files = oEvent.getParameters().files;

                for (var i = 0; i < files.length; i++) {
                    var file = files[i];
                    var reader = new FileReader();
                    let oFileData = {
                        RequestId: "",
                        AttachmentId: "",
                        ScreenType: "",
                        AttachSection: sAttachSection,
                        FileName: file.name.toString(),
                        MimeType: file.type.toString(),
                        Value: ""
                    }
                    reader.onload = function (readeroEvent) {
                        oFileData.Value = (!readeroEvent ? btoa(reader.content) : btoa(readeroEvent.target.result));
                        oProbationModel.getData().Attachments.results.push(oFileData);
                        if (j == files.length) {
                            oViewModel.setProperty("/busyPage", false);
                        }
                    };
                    reader.readAsBinaryString(file);
                    j = j + 1;

                }

            },

            onFileUploadPress: function (oEvent) {
                oViewModel.setProperty("/busyPage", true);

                var oFileUploader = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new FileUploaderParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oFileUploader.addHeaderParameter(oCustomerHeaderToken);

                MessageToast.show("File Selected");
                if (oFileUploader.getProperty("name") === "uploadForm")
                    sAttachSection = "Probation Form";
                else if (oFileUploader.getProperty("name") === "uploadSign")
                    sAttachSection = "Authority Sign";
                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    this.handleFileSelect(oEvent);
                } else {
                    //alert('The File APIs are not fully supported in this browser.');  
                }
            },

            onAfterItemAdded: function (oEvent) {

                let file = oEvent.getParameters().item.getFileObject(),
                    reader = new FileReader(),
                    oFileData = {
                        RequestId: "",
                        AttachmentId: "",
                        ScreenType: "",
                        AttachSection: "",
                        uploadSate: "Complete",
                        FileName: file.name.toString(),
                        MimeType: file.type.toString(),
                        Value: ""
                    }
                reader.onload = function (readeroEvent) {
                    debugger;
                    oFileData.Value = (!readeroEvent ? btoa(reader.content) : btoa(readeroEvent.target.result));
                    oTestSectionModel.getData().push(oFileData);
                };
                reader.readAsBinaryString(file);
            },

            // startUpload: function() {
            //     debugger;
            //     var oUploadSet = this.byId("UploadSet");
            //     var cFiles = oUploadSet.getIncompleteItems().length;

            //     if (cFiles > 0) {
            //         oUploadSet.upload();
            //     }
            // },

            //Upload set

            onBeforeUploadStarts: function (oEvent) { //track file upload progress
                debugger;
                var oUploadSet = oEvent.getSource(),
                    iOldList = oUploadSet.getIncompleteItems().length;
                setTimeout(() => this.checkFileUploadFailed(oUploadSet, iOldList), 10000); // recursive func that checks status of itemslist
                var oItemToUpload = oEvent.getParameter("item");
                var oCustomerHeaderToken = new sap.ui.core.Item({
                    key: "x-csrf-token",
                    text: this.getModel().getSecurityToken()
                });

                // Header Slug
                var oCustomerHeaderSlug = new sap.ui.core.Item({
                    key: "slug",
                    text: oItemToUpload.getFileName() + ";" + this._documentNumber
                });

                oUploadSet.removeAllHeaderFields();
                oUploadSet.addHeaderField(oCustomerHeaderToken);
                oUploadSet.addHeaderField(oCustomerHeaderSlug);

                // if (iOldList > 0) {
                //     oUploadSet.upload();
                // }
                // this.startUpload();
            },

            onUploadCompleted: function (oEvent) {
                debugger;
            },

            checkFileUploadFailed: function (oUploadSet, iOldList) {
                if (iOldList !== 0) {
                    var iNewList = oUploadSet.getIncompleteItems().length;
                    if (iNewList === iOldList) {
                        MessageToast.show("File upload(s) pending");
                        if (!this.iPendingFilesCounter) this.iPendingFilesCounter = 0;
                        this.iPendingFilesCounter += 1;
                        if (this.iPendingFilesCounter === 3) {
                            MessageBox.error("File uploads taking longer than expected.");
                            oUploadSet.setBusy(false);
                        }
                        var iOldList = iNewList;
                        setTimeout(() => this.checkFileUploadFailed(oUploadSet, iOldList), 10000);
                    }
                }
            },

            onFileTypeMismatch: function (oEvent) {
                var oItem = oEvent.getParameter("item");
                this.byId("UploadSet").removeIncompleteItem(oItem); //remove pending item user tried to add
                new sap.m.MessageToast.show(oItem.getProperty("fileName").split(".")[1] + " file type is not supported"); //show message toast with the specific fileType that isn't supported
            },

            onFileSizeExceeded: function (oEvent) {
                var oAttachmentUpl = this.byId("UploadSet"),
                    oItem = oEvent.getParameter("item");
                oAttachmentUpl.removeIncompleteItem(oItem); //remove pending item user tried to add
                new sap.m.MessageToast.show("Maximum file size of " + oAttachmentUpl.getMaxFileSize() + " MB exceeded"); //show message toast with the max file size supported
            },

            //Handle Link - Report To Section
            handleLinkPress: function () {
                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
                oCrossAppNavigator.isIntentSupported(["zprobationrep-display"])
                    .done(function (aResponses) { })
                    .fail(function () { });
                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                    target: {
                        semanticObject: "zprobationrep",
                        action: "display"
                    }
                }));

                var url = window.location.href.split('#')[0] + hash;
                sap.m.URLHelper.redirect(url, true);
            },


            ////

        });
    });
