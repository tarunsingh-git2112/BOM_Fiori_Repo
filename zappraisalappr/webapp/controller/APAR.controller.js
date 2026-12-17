sap.ui.define(
    [
        "sap/ui/core/mvc/Controller",
        "sap/ui/model/json/JSONModel",
        "sap/m/MessageBox",
        "sap/m/MessageToast",
        "sap/m/UploadCollectionParameter",
        "sap/m/upload/Uploader",
        "sap/ui/core/Fragment"
    ],

    function (Controller, JSONModel, MessageBox, MessageToast, UploadCollectionParameter, Uploader, Fragment) {
        "use strict";

        var that,
            iPernr,
            sReqId,
            AppraisalYearMDL,
            HeaderMDL,
            PersonalInfoMDL,
            PreviousAssignMDL,
            QualificationMDL,
            PromotionMDL,
            TransferMDL,
            TrainingDetailsMDL,
            TrainingNeedMDL,
            HealthMDL,
            DisciplinaryMDL,
            LeaveMDL,
            FYStartDate,
            FYEndDate,
            SelfAppraisalSumMDL,
            SelfAppraisalComMDL,
            KRAforZoHoMDL,
            BusinessDimensionforBoMDL,
            BusinessDimensionforZoHoMDL,
            ManagerialDimensionMDL,
            sAttachSection,
            OverallSummaryMDL,
            QuarterlyMDL,
            ReviewingAuthMDL,
            AuthorityMDL,
            CommentAuthMDL,
            AuthorityAttachmentMDL,
            ViewModel,
            AppraisalDetailsMDL,
            iLoginPernr,                // Login Pernr
            DimensionTypeforKRA,
            ParameterCode,
            SubParameterCode,
            DimensionTypeforManagerial,
            KRAforZoHoValueMDL,
            iTableRowIndex,
            ReportingPernr,
            ReviewingPernr,
            AcceptingPernr,
            sStartDate,
            sEndDate,
            CalReviewMark,
            CalAcceptMark,
            ReportingMarks,
            ReviewingMarks,
            sFormatType,
            sOffice,
            iCurrentApprovalPernr,
            iCurrentApprovalLevel,
            sActiveScreenType,
            oServiceModel,
            ReviewingMarks,
            AchCalRepotingMarks,
            AchCalReviewingMarks,
            AchRepotingMarks,
            AchReviewingMarks,
            MaxMarks,
            sLoginAuthority,
            QuarterAchMarks,
            QuarterMaxMarks,
            SectionDetailsMDL,
            oTrainMDL,
            oTrainMDL1,
            TrainingMDL,
            TrainingMDL1,
            TrainsugMDL,
            iTableRowIndex,
            TrainsugMDL1,
            StatusField,
            Trainingcl,
            changeFlag = false,
            SaveFlag = false;

        return Controller.extend("zappraisalappr.controller.APAR", {

            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('APAR').attachPatternMatched(this._onObjectMatched, this);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("APARList");
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull1").setVisible(false);
                this.getView().byId("idExitFull").setVisible(true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull1").setVisible(true);
                this.getView().byId("idExitFull").setVisible(false);
            },

            //close button will appear on mobile device - for master-detail navigation
            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            _onObjectMatched: function (oEvent) {
                that = this;

                var sLoginUserId = sap.ushell.Container.getService("UserInfo").getUser().getId();
                if (sLoginUserId !== 'DEFAULT_USER') {
                    iLoginPernr = Number(sLoginUserId.substr(1, sLoginUserId.length));
                }
                else {
                     //iLoginPernr = 25153;
                    // iLoginPernr = 20150;
                    // iLoginPernr = 30840;
                    // iLoginPernr = 25517;
                    // iLoginPernr = 33343;
                    // iLoginPernr = 22663;
                    // iLoginPernr = 29504;
                    // iLoginPernr = 13828;
                    // iLoginPernr = 22441;
                     //iLoginPernr = 32471;
                    // iLoginPernr = 22940;
                }
                 var oArgs = this.getView().getModel("oGlobalModel").getProperty("/NavParams");
if (!oArgs) {
    this.getOwnerComponent().getRouter().navTo("APARList");
    return;
}
sReqId = oArgs.RequestId;
iPernr = parseInt(oArgs.Pernr);
FYStartDate = oArgs.FiscalYearBegda;
FYEndDate = oArgs.FiscalYearEndda;
sLoginAuthority = oArgs.sLoginAuthority;
 FYStartDate = oArgs.FiscalYearBegda;
FYEndDate = oArgs.FiscalYearEndda;
                // sReqId = oEvent.getParameter('arguments').RequestId;
                // iPernr = parseInt(oEvent.getParameter('arguments').Pernr);
                // FYStartDate = oEvent.getParameter('arguments').FiscalYearBegda;
                // FYEndDate = oEvent.getParameter('arguments').FiscalYearEndda;
                // sLoginAuthority = oEvent.getParameter('arguments').sLoginAuthority;
                // that.getView().byId("idExitFull").setVisible(false);

                // that.getView().byId("ObjectPageLayout").getSections("ObjectPageSection1").setProperty("/indexOfSection", -1);

                ViewModel = new JSONModel({
                    busyPage: false,
                    delayPage: 0,
                    BusyPersonalInfo: false,
                    BusyQualification: false,
                    BusyPromotion: false,
                    BusyTransfer: false,
                    BusyTraining: false,
                    BusyTrainingNeed: false,
                    BusyHealth: false,
                    BusyLeave: false,
                    BusyDisciplinary: false,
                    BusySelfAppraisalSum: false,
                    BusySelfAppraisalCom: false,
                    BusySelfAppraisalAttachment: false,
                    BusyDelayAttachment: true,
                    delayPage: 0,
                    BusyDelayPersonalInfo: 0,
                    BusyDelayQualification: 0,
                    BusyDelayPromotion: 0,
                    BusyDelayTransfer: 0,
                    BusyDelayTraining: 0,
                    BusyDelayTrainingNeed: 0,
                    BusyDelayHealth: 0,
                    BusyDelayLeave: 0,
                    BusyDelayDisciplinary: 0,
                    BusyDelaySelfAppraisalSum: 0,
                    BusyDelaySelfAppraisalCom: 0,
                    BusyDelaySelfAppraisalAttachment: 0,
                    BusyAttachment: 0,
                    Attachments: [],
                    selfAppraisalRowcount: 0,
                    KRAforZoHoRowcount: 0,
                    BDforZoHoRowcount: 0,
                    BDforBoRowcount: 0,
                    MDRowcount: 0,
                    SummaryRowcount: 0,
                    QuarterRowcount: 0,
                    CommentAuthRowcount: 0,
                    BudgetaryTab: true,
                    NonBudgetaryTab: true,
                    TableVisibility: {
                        BusinessDimension: false,
                        KRAforZmBm: false,
                        KRAforBo: false,
                        KRAforZoHo: false,
                        BusinessDimforBo: false,
                        BusinessDimensionforZoHo: false,
                    },
                    Selfppraisal: {
                        ReportingComment: true
                    },
                    Authority: {
                        uploadButtonInvisible: true,
                    },
                    ZoHoMaxMarks: 0,
                    ZoHoAchievedMarks: 0,
                    ManagerialMaxMarks: 0,
                    ManagerialAchievedMarks: 0,
                    MaxMarks: 0,
                    ReportingMarks: 0,
                    CalReviewMark: 0,
                    CalAcceptMark: 0,
                    reportingAuthority: {
                        visible: false,
                        editable: true,
                        editable1: true,
                        edit: true
                    },
                    reviewingAuthority: {
                        visible: false,
                        editable: false
                    },
                    acceptingAuthority: {
                        visible: false,
                        editable: false
                    },
                    footer: {
                        enabled: false
                    },
                    Attachment: {
                        editable: false
                    },
                    summaryWidth: {
                        reporting: '0%',
                        reviewing: '0%',
                        accepting: '0%'
                    },
                    authorityCommentWidth: {
                        reporting: '0%',
                        reviewing: '0%',
                        accepting: '0%'
                    },
                    AchRepotingMarks: 0,
                    AchReviewingMarks: 0,
                    QuarterMaxMarks: 0,
                    QuarterAchMarks: 0,
                });
                that.getView().setModel(ViewModel, "ViewModel");

                AppraisalYearMDL = new JSONModel([]);
                that.getView().setModel(AppraisalYearMDL, "AppraisalYearMDL");

                var startDate = FYStartDate.split("-")[0];
                var endDate = FYEndDate.split("-")[0];

                that.getView().getModel("ViewModel").setProperty("/StartYear", startDate);
                that.getView().getModel("ViewModel").setProperty("/EndYear", endDate);

                if (sap.ui.Device.system.phone) {
                    that.getView().byId("idAppYear").setVisible(false);
                    that.getView().byId("idButt").setVisible(false);
                    that.getView().byId("idAppYearMob").setVisible(true);
                    that.getView().byId("idButMob").setVisible(true);
                } else {
                    that.getView().byId("idAppYear").setVisible(true);
                    that.getView().byId("idButt").setVisible(true);
                    that.getView().byId("idAppYearMob").setVisible(false);
                    that.getView().byId("idButMob").setVisible(false);
                }

                HeaderMDL = new JSONModel([]);
                that.getView().setModel(HeaderMDL, "HeaderMDL");

                QualificationMDL = new JSONModel([]);
                that.getView().setModel(QualificationMDL, "QualificationMDL");

                PromotionMDL = new JSONModel([]);
                that.getView().setModel(PromotionMDL, "PromotionMDL");

                TransferMDL = new JSONModel([]);
                that.getView().setModel(TransferMDL, "TransferMDL");

                TrainingDetailsMDL = new JSONModel([]);
                that.getView().setModel(TrainingDetailsMDL, "TrainingDetailsMDL");

                TrainingNeedMDL = new JSONModel([]);
                that.getView().setModel(TrainingNeedMDL, "TrainingNeedMDL");

                LeaveMDL = new JSONModel([]);
                that.getView().setModel(LeaveMDL, "LeaveMDL");

                DisciplinaryMDL = new JSONModel([]);
                that.getView().setModel(DisciplinaryMDL, "DisciplinaryMDL");

                HealthMDL = new JSONModel([]);
                that.getView().setModel(HealthMDL, "HealthMDL");

                PersonalInfoMDL = new JSONModel([]);
                that.getView().setModel(PersonalInfoMDL, "PersonalInfoMDL");

                PreviousAssignMDL = new JSONModel([]);
                that.getView().setModel(PreviousAssignMDL, "PreviousAssignMDL");

                SelfAppraisalSumMDL = new JSONModel([]);
                that.getView().setModel(SelfAppraisalSumMDL, "SelfAppraisalSumMDL");

                SelfAppraisalComMDL = new JSONModel([]);
                that.getView().setModel(SelfAppraisalComMDL, "SelfAppraisalComMDL");

                KRAforZoHoMDL = new JSONModel([]);
                that.getView().setModel(KRAforZoHoMDL, "KRAforZoHoMDL");

                // Value Help 
                KRAforZoHoValueMDL = new JSONModel([]);
                that.getView().setModel(KRAforZoHoValueMDL, "KRAforZoHoValueMDL");

                BusinessDimensionforBoMDL = new JSONModel([]);
                that.getView().setModel(BusinessDimensionforBoMDL, "BusinessDimensionforBoMDL");

                BusinessDimensionforZoHoMDL = new JSONModel([]);
                that.getView().setModel(BusinessDimensionforZoHoMDL, "BusinessDimensionforZoHoMDL");

                ManagerialDimensionMDL = new JSONModel([]);
                that.getView().setModel(ManagerialDimensionMDL, "ManagerialDimensionMDL");

                OverallSummaryMDL = new JSONModel([]);
                that.getView().setModel(OverallSummaryMDL, "OverallSummaryMDL");

                QuarterlyMDL = new JSONModel([]);
                that.getView().setModel(QuarterlyMDL, "QuarterlyMDL");

                ReviewingAuthMDL = new JSONModel([]);
                that.getView().setModel(ReviewingAuthMDL, "ReviewingAuthMDL");

                AuthorityMDL = new JSONModel([]);
                that.getView().setModel(AuthorityMDL, "AuthorityMDL");

                CommentAuthMDL = new JSONModel([]);
                that.getView().setModel(CommentAuthMDL, "CommentAuthMDL");

                AppraisalDetailsMDL = new JSONModel([]);
                that.getView().setModel(AppraisalDetailsMDL, "AppraisalDetailsMDL");

                // Get Section Model
                SectionDetailsMDL = new JSONModel([]);
                that.getView().setModel(SectionDetailsMDL, "SectionDetailsMDL");

                // Training Requirement Models
                // Training Category
                oTrainMDL = new JSONModel([]);
                that.getView().setModel(oTrainMDL, "oTrainMDL");

                // training SubCategory
                oTrainMDL1 = new JSONModel([]);
                that.getView().setModel(oTrainMDL1, "oTrainMDL1");

                // Trianing Requirement Table
                TrainingMDL = new JSONModel([]);
                that.getView().setModel(TrainingMDL, "TrainingMDL");

                // Trianing Approver Requirement Table
                TrainingMDL1 = new JSONModel([]);

                that.getView().setModel(TrainingMDL1, "TrainingMDL1");

                // Training Suggestion 
                TrainsugMDL = new JSONModel([]);
                that.getView().setModel(TrainsugMDL, "TrainsugMDL");

                // Training Approver Suggestion 
                TrainsugMDL1 = new JSONModel([]);
                that.getView().setModel(TrainsugMDL1, "TrainsugMDL1");

                // Training call 
                Trainingcl = new JSONModel([]);
                that.getView().setModel(Trainingcl, "Trainingcl");


                // Authority Feedback Tab Attachment 
                AuthorityAttachmentMDL = new JSONModel([]);
                that.getView().setModel(AuthorityAttachmentMDL, "AuthorityAttachmentMDL");

                // change this to normal model 
                var obj = {
                    "Attachments1": []
                };
                var oSelfAppraisalAttachmentMDL = new JSONModel(obj);
                this.getView().setModel(oSelfAppraisalAttachmentMDL, "SelfAppraisalAttachmentMDL");
                oServiceModel = that.getOwnerComponent().getModel();

                that.getView().getModel("oGlobalModel").setProperty("/Submit", false);
                that.getView().getModel("oGlobalModel").setProperty("/Save", false);

                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                var sHeaderCall = encodeURIComponent("Pernr=" + iPernr + ",FiscalYearBegda=datetime'" + FYStartDate + "',FiscalYearEndda=datetime'" + FYEndDate + "'");
                //Displaying Header details
                oBackEndModel.read("/EmployeeInfoSet(" + sHeaderCall + ")", {
                    success: (that._fGetHeaderSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            onAfterRendering: function () {
                var oSections = this.getView().byId("ObjectPageLayout").getSections();
                oSections.forEach(function (oSection) {
                    oSection.$().attr("tabindex", "-1");
                });
            },

            _fGetHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("HeaderMDL").setData(oData);

                that._fGetAppraisalInfo();

                if (that.byId("ObjectPageLayout").getAssociation("selectedSection") == null) {
                    that.fGetAppraiseeDetails();
                }
                else {
                    switch (that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1]) {
                        case 'ObjectPageSection1':          // Appraisee Information Section
                            that.fGetAppraiseeDetails();
                            break;
                        case 'ObjectPageSection4':          // Self Evaluation Section
                            that.fnGetSelfAppraisal();
                        default:
                            break;
                    }
                }
            },

            _fGetAppraisalInfo: function () {
                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                var sAppraisalInfoCall = "Pernr=" + iPernr + ",RequestId='" + sReqId + "',FiscalYearBegda=datetime'" + encodeURIComponent(FYStartDate) + "',FiscalYearEndda=datetime'" + encodeURIComponent(FYEndDate) + "'";

                //Appraisal details
                oBackEndModel.read("/AppraisalDetailsSet(" + sAppraisalInfoCall + ")", {
                    // filters: aFilters,
                    success: (that._fGetAppraisalDetailsInfoSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetAppraisalDetailsInfoSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("AppraisalDetailsMDL").setData(oData);
                ReportingPernr = AppraisalDetailsMDL.oData.ReportingPernr;
                ReviewingPernr = AppraisalDetailsMDL.oData.ReviewingPernr;
                AcceptingPernr = AppraisalDetailsMDL.oData.AcceptingPernr;
                iCurrentApprovalPernr = AppraisalDetailsMDL.oData.CurrentApprovalPernr;
                iCurrentApprovalLevel = AppraisalDetailsMDL.oData.CurrentApprovalLevel;

                StatusField = oData.Reqst;

                that._fGetSectionsDetails();   //Tab Visibilty

                if (that.byId("ObjectPageLayout").getAssociation("selectedSection") != null) {
                    if (that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == 'ObjectPageSection2' || that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == 'ObjectPageSection21' || that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == 'ObjectPageSection6') {
                        // that._fGetFormatDetails();
                    }
                }
            },

            // Appraisee Details Tab
            fGetAppraiseeDetails: function () {

                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();
                var aFilters = [];
                var startDate = new Date(FYStartDate);
                var endDate = new Date(FYEndDate);
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
                // aFilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, sReqId));
                aFilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30)));
                aFilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));

                // for Transfer and Promotion all data from start - 08.06.2023
                var aFilters1 = [];
                aFilters1.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
                aFilters1.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(1900, 3, 1, 12, 30)));
                aFilters1.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));

                var sPersonalInfoCall = encodeURIComponent("Pernr=" + iPernr + ",FiscalYearBegda=datetime'" + FYStartDate + "',FiscalYearEndda=datetime'" + FYEndDate + "'");


                //Personal details Get Call
                oBackEndModel.read("/PersonalInfoSet(" + sPersonalInfoCall + ")", {
                    success: (that._fGetPersonalInfoSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // Promotion details Get Call
                oBackEndModel.read("/PromotionSet()", {
                    filters: aFilters1,
                    success: (that._fGetPromotionInfoSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // Transfer Details Get Call
                oBackEndModel.read("/TransferSet()", {
                    filters: aFilters1,
                    success: (that._fGetTransferInfoSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // Qualification Details Get Call
                oBackEndModel.read("/QualificationSet()", {
                    filters: aFilters,
                    success: (that._fGetQualifiactionInfoSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // Training Details Get Call
                oBackEndModel.read("/TrainingDetailsSet()", {
                    filters: aFilters,
                    success: (that._fGetTrainingInfoSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // Health Details Get Call
                oBackEndModel.read("/HealthDetailsSet()", {
                    filters: aFilters,
                    success: (that._fGetHealthInfoSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // Training Needs Details Get Call
                var DateStart = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30);
                var DateEnd = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30);

                var oBackEndModel = that.getOwnerComponent().getModel();
                oBackEndModel.callFunction("/FetchSelfApprTraining", {
                    urlParameters: {
                        Pernr: iPernr,
                        FisicalYearBegda: DateStart,
                        FisicalYearEndda: DateEnd,
                    },
                    success: function (oData, response) {
                        TrainingNeedMDL.setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });


                // oBackEndModel.read("/TrainingNeedSet()", {
                //     filters: aFilters,
                //     success: (that._fGetTrainingNeedsInfoSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

                // Leave Details Get Call
                oBackEndModel.read("/LeaveDetailsSet()", {
                    filters: aFilters,
                    success: (that._fGetLeaveInfoSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // Disciplinary Details Get Call
                oBackEndModel.read("/DisciplinaryDetailsSet()", {
                    filters: aFilters,
                    success: (that._fGetDisciplinaryInfoSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetPersonalInfoSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("PersonalInfoMDL").setData(oData);
            },

            _fGetQualifiactionInfoSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("QualificationMDL").setData(oData.results);
            },

            _fGetPromotionInfoSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("PromotionMDL").setData(oData.results);
            },

            _fGetTransferInfoSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("TransferMDL").setData(oData.results);
            },

            _fGetTrainingInfoSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("TrainingDetailsMDL").setData(oData.results);
            },

            _fGetTrainingNeedsInfoSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                // that.getView().getModel("TrainingNeedMDL").setData(oData.results);
                that.getView().getModel("TrainingMDL").setData(oData.results);
                that.getView().getModel("Trainingcl").setData(oData.results);

                var oApproverData = that.getView().getModel("TrainingMDL1").getData() || [];


                var requesterCount = oData.results.filter(function (item) {
                    return item.Pernr === iPernr;
                }).length;


                var totalCount = requesterCount + oApproverData.length;


                var oAddButton = that.getView().byId("idAdd");
                if (oAddButton) {
                    oAddButton.setEnabled(totalCount < 6);
                }
            },

            _fGetHealthInfoSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("HealthMDL").setData(oData.results);
            },

            _fGetLeaveInfoSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("LeaveMDL").setData(oData.results);
            },

            _fGetDisciplinaryInfoSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("DisciplinaryMDL").setData(oData.results);
            },

            // Section change 
            onChangeSection: function (oEvent) {

                var oTitle = oEvent.mParameters.section.mProperties.title;
                var sActiveTab = that.getView().byId("ObjectPageLayout").getSelectedSection();




                // var oObjectPageLayout = this.getView().byId("ObjectPageLayout");

                // if (oObjectPageLayout && oSection) {
                //     oObjectPageLayout.setSelectedSection(oSection); 
                // }

                if (!this.lastValidSection) {
                    this.lastValidSection = sActiveTab;
                }

                // function shouldValidate() {
                //     return !(iCurrentApprovalLevel === 3 && sLoginAuthority === "ACCEPTING");
                // }



                if (oTitle == "Appraise Information" || oTitle == "APPRAISE INFORMATION") {
                    if (changeFlag == true && SaveFlag == false) {
                        // if (shouldValidate() && changeFlag === true && SaveFlag === false) {
                        sap.m.MessageBox.error("Kindly save the data before proceeding ahead.", {
                            onClose: function () {
                                that.getView().byId("ObjectPageLayout").setSelectedSection(that.lastValidSection);
                            }
                        });
                        // this.getView().byId("idSave").setVisible(true);
                        // this.getView().byId("idSubmit").setVisible(false);
                        return;
                    }

                    this.getView().byId("idSave").setVisible(false);
                    this.getView().byId("idSubmit").setVisible(false);
                    // this.getView().byId("idSave").setVisible(true);
                    // this.getView().byId("idSubmit").setVisible(false);
                    that.fGetAppraiseeDetails();
                }
                if (oTitle == "Budgetary" || oTitle == "BUDGETARY") {
                    if (changeFlag == true && SaveFlag == false) {
                        sap.m.MessageBox.error("Kindly save the data before proceeding ahead.", {
                            onClose: function () {
                                that.getView().byId("ObjectPageLayout").setSelectedSection(that.lastValidSection);
                            }
                        });
                        // this.getView().byId("idSave").setVisible(true);
                        // this.getView().byId("idSubmit").setVisible(false);
                        return;
                    }
                    this.getView().byId("idSave").setVisible(true);
                    this.getView().byId("idSubmit").setVisible(false);

                    ViewModel.oData.TableVisibility.KRAforBo = false;
                    ViewModel.oData.TableVisibility.KRAforZmBm = false;
                    ViewModel.oData.TableVisibility.BusinessDimforBo = false;

                    that._fGetAppraisalInfo();

                    // that.fnGetKRAforBoDetails("OBUD"); // Commented on 05-05-2026 to call 2025-2026 data on budgetary KRA Table
                    that.fnGetKRAforZoHoDetails("NBUD");  // Added on 05-05-2026 to call 2025-2026 data on budgetary KRA Table
                    that.fnGetKRAforZmBmDetails("MBUD");
                    that.fnGetBusinessDimforBoDetails("BUD");
                    that.fnGetManagerialDimDetails("BUD");
                    that.fnVisibilityofRow();
                    ViewModel.refresh();
                    DimensionTypeforManagerial = "BGM";
                    DimensionTypeforKRA = "NBK";
                }
                if (oTitle == "Non-Budgetary" || oTitle == "NON-BUDGETARY") {

                    // if (shouldValidate() && changeFlag === true && SaveFlag === false) {
                    if (changeFlag == true && SaveFlag == false) {
                        //     sap.m.MessageBox.error("Kindly save the data before proceeding ahead.", {
                        //         onClose: function () {
                        //             that.getView().byId("ObjectPageLayout").setSelectedSection(that.lastValidSection);
                        //         }
                        //     });
                        // this.getView().byId("idSave").setVisible(true);
                        // this.getView().byId("idSubmit").setVisible(false);
                        //     return;
                        // }



                        var validationResult = this._validateNonBudgetaryMarks({ validateKRA: true, validateManagerial: true });
                        if (!validationResult.valid) {
                            sap.m.MessageBox.error(validationResult.message, {

                                onClose: function () {
                                    that.getView().byId("ObjectPageLayout").setSelectedSection(that.lastValidSection);
                                }
                            });
                            return;
                        }

                        sap.m.MessageBox.error("Kindly save the data before proceeding ahead.", {
                            onClose: function () {
                                that.getView().byId("ObjectPageLayout").setSelectedSection(that.lastValidSection);
                            }
                        });
                        return;
                    }




                    //                      for (var i = 0; i < KRAforZoHoMDL.oData.length; i++) {
                    //         if (KRAforZoHoMDL.oData[i].TargetDescriptionAlloted == "") {

                    //  changeFlag = true;
                    //             SaveFlag = false;


                    //             sap.m.MessageBox.error("Kindly check all the KRA marks before proceeding.", {

                    //                 onClose: function () {
                    //                     that.getView().byId("ObjectPageLayout").setSelectedSection(that.lastValidSection);
                    //                 }
                    //             });
                    //             return;
                    //         }
                    //     }


                    //     for (var i = 0; i < ManagerialDimensionMDL.oData.length; i++) {
                    //         if (ManagerialDimensionMDL.oData[i].MarksAlloted == "0") {

                    //  changeFlag = true;
                    //             SaveFlag = false;

                    //             sap.m.MessageBox.error("Kindly check all the Managerial Dimensions marks before proceeding.", {
                    //                 onClose: function () {
                    //                     that.getView().byId("ObjectPageLayout").setSelectedSection(that.lastValidSection);
                    //                 }
                    //             });
                    //             return;
                    //         }
                    // }


                    this.lastValidSection = sActiveTab;

                    this.getView().byId("idSave").setVisible(true);
                    this.getView().byId("idSubmit").setVisible(false);

                    ViewModel.oData.TableVisibility.KRAforZoHo = false;
                    ViewModel.oData.TableVisibility.BusinessDimensionforZoHo = false;
                    
                    that.fnGetKRAforBoDetails("NBUD"); // Added on 11-05-2026 to call 2025-2026 data on budgetary KRA Table
                    that._fGetAppraisalInfo();
                    that.fnGetKRAforZoHoDetails("NBUD");
                    that.fnGetBusinessDimensionforZoHoDetails("NBUD");
                    that.fnGetManagerialDimDetails("NBUD");
                    that.fnVisibilityofRow();
                    ViewModel.refresh();
                    DimensionTypeforManagerial = "NBM";
                    DimensionTypeforKRA = "NBK";
                }

                if (oTitle == "Self Appraisal" || oTitle == "SELF APPRAISAL") {

                    // if (shouldValidate() && changeFlag === true && SaveFlag === false) {
                    if (changeFlag == true && SaveFlag == false) {
                        sap.m.MessageBox.error("Kindly save the data before proceeding ahead.", {
                            onClose: function () {
                                that.getView().byId("ObjectPageLayout").setSelectedSection(that.lastValidSection);
                            }
                        });
                        // this.getView().byId("idSave").setVisible(true);
                        // this.getView().byId("idSubmit").setVisible(false);
                        return;
                    } else {
                        this.getView().byId("idSave").setVisible(true);
                        this.getView().byId("idSubmit").setVisible(false);
                        that.fnGetSelfAppraisal();
                        that.fnVisibilityofRow();
                    }
                }

                if (oTitle == "Authority Feedback" || oTitle == "AUTHORITY FEEDBACK") {
                    // if (shouldValidate() && changeFlag === true && SaveFlag === false) {
                    if (changeFlag == true && SaveFlag == false) {
                        sap.m.MessageBox.error("Kindly save the data before proceeding ahead.", {
                            onClose: function () {
                                that.getView().byId("ObjectPageLayout").setSelectedSection(that.lastValidSection);
                            }
                        });
                        // this.getView().byId("idSave").setVisible(true);
                        // this.getView().byId("idSubmit").setVisible(true);
                        return;
                    } else {
                        this.getView().byId("idSave").setVisible(true);
                        this.getView().byId("idSubmit").setVisible(true);
                        that._fGetAppraisalInfo();
                        that._fGetAuthorityRequestDetails();
                        that._fGetQuarterlyRequestDetails();
                        that.fnVisibilityofRow();
                        ViewModel.refresh();
                    }
                }
                if (oTitle !== "Appraise Information" && oTitle !== "APPRAISE INFORMATION") {
                    this.lastValidSection = sActiveTab;
                }
            },


            // Format Detail for Visible of the Budgetary & Non Budgetary
            _fGetFormatDetails: function () {
                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();
                var aFilters = [];
                var startDate = new Date(FYStartDate);
                var endDate = new Date(FYEndDate);
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
                aFilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30)));
                aFilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));

                //Format details
                oBackEndModel.read("/FormatSet()", {
                    filters: aFilters,
                    success: (that._fGetFormatDetailsSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetFormatDetailsSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                // that.getView().getModel("FormatDetailsMDL").setData(oData.results);
                oData.results.map(item => {
                    sFormatType = item.FormatType;
                    sOffice = item.Office;
                    if (item.FormatType === 'NBUD') {
                        // Handle KRA NB (KRAZoHo) Table, BDIM NB (BusinessDimZoHo) Table Visible 
                        ViewModel.oData.TableVisibility.KRAforZoHo = true;
                        that.fnGetKRAforZoHoDetails(iPernr, FYStartDate, FYEndDate, item.FormatType, item.Cadre, item.Office);
                        DimensionTypeforManagerial = "NBM";
                        DimensionTypeforKRA = "NBK";
                        ViewModel.oData.TableVisibility.BusinessDimensionforZoHo = true;
                        that.fnGetBusinessDimensionforZoHoDetails(iPernr, FYStartDate, FYEndDate, item.FormatType, item.Cadre, item.Office);
                    }
                    else if (item.FormatType === 'OBUD') {
                        // Handle KRA Bud (KRAforBo) Table, BDIM Bud (BusinessDimBo) Table Visible 

                        ViewModel.oData.TableVisibility.KRAforBo = true;
                        that.fnGetKRAforBoDetails(iPernr, FYStartDate, FYEndDate, item.FormatType, item.Cadre, item.Office);

                        DimensionTypeforManagerial = "BGM";

                        ViewModel.oData.TableVisibility.BusinessDimforBo = true;
                        that.fnGetBusinessDimforBoDetails(iPernr, FYStartDate, FYEndDate, item.FormatType, item.Cadre, item.Office);
                    }
                    else if (item.FormatType === 'MBUD') {
                        // Handle KRA Bud (KRAforZmBm) Table Visible 

                        ViewModel.oData.TableVisibility.KRAforZmBm = true;
                        that.fnGetKRAforZmBmDetails(iPernr, FYStartDate, FYEndDate, item.FormatType, item.Cadre, item.Office);
                        DimensionTypeforManagerial = "BGM";
                    }
                    that.fnGetManagerialDimDetails(iPernr, FYStartDate, FYEndDate, item.FormatType, item.Cadre, item.Office);
                })
                if (that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == 'ObjectPageSection6') {          // Authority Feedback
                    that._fGetAuthorityRequestDetails(sFormatType, sOffice);
                    that._fGetQuarterlyRequestDetails();
                }
                that.fnVisibilityofRow();
                ViewModel.refresh();
                ViewModel.setProperty("/BusyBudgetary", false);
            },

            // Tab Detail for Visible of the Budgetary & Non Budgetary
            _fGetSectionsDetails: function () {

                var startDate = new Date(FYStartDate);
                var endDate = new Date(FYEndDate);
                var DateStart = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30);
                var DateEnd = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30);

                var oBackEndModel = that.getOwnerComponent().getModel();
                //Section details
                oBackEndModel.callFunction("/GetSections", {
                    urlParameters: {
                        Pernr: iPernr,
                        FisicalYearBegda: DateStart,
                        FisicalYearEndda: DateEnd,
                        RequestId: decodeURIComponent(sReqId),
                    },
                    success: function (oData, response) {
                        SectionDetailsMDL.setData(oData.results);
                        for (let i = 0; i < oData.results.length; i++) {
                            if (oData.results[i].Key == "NBUD") {
                                that.getView().byId("ObjectPageSection21").setVisible(true);
                                that.getView().byId("ObjectPageSection2").setVisible(false); // Added on 05-05-2026 by Ram
                            }
                            if (oData.results[i].Key == "BUD") {
                                that.getView().byId("ObjectPageSection2").setVisible(true);
                                that.getView().byId("ObjectPageSection21").setVisible(false); // Added on 05-05-2026 by Ram
                            }
                        }
                    },
                    error: (that._fBackEndInvocationError)
                });
            },

            // KRA for ZoHo Details
            // fnGetKRAforZoHoDetails: function (iPernr, FYStartDate, FYEndDate, FormatType, Cadre, Office) {
            fnGetKRAforZoHoDetails: function (FormatType) {

                var oBackEndModel = that.getOwnerComponent().getModel();
                // sap.ui.core.BusyIndicator.show();
                // var aFilters = [];
                var startDate = new Date(FYStartDate);
                var endDate = new Date(FYEndDate);
                var DateStart = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30);
                var DateEnd = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30);
                // aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
                // aFilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30)));
                // aFilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));
                // aFilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, decodeURIComponent(sReqId)));
                // aFilters.push(new sap.ui.model.Filter("FormatType", sap.ui.model.FilterOperator.EQ, FormatType));
                // aFilters.push(new sap.ui.model.Filter("Cadre", sap.ui.model.FilterOperator.EQ, Cadre));
                // aFilters.push(new sap.ui.model.Filter("Office", sap.ui.model.FilterOperator.EQ, Office));

                // ViewModel.setProperty("/BusyKRAZoHo", false);

                // oBackEndModel.read("/NonBudgetaryKRASet()", {
                //     filters: aFilters,
                //     success: (that._fGetNonBudgetaryKRAZoHoDetailsSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

                oBackEndModel.callFunction("/FetchNonBudgetaryKRAs", {
                    urlParameters: {
                        Pernr: iPernr,
                        FisicalYearBegda: DateStart,
                        FisicalYearEndda: DateEnd,
                        FormatType: FormatType,
                        RequestId: decodeURIComponent(sReqId)
                    },
                    success: (that._fGetNonBudgetaryKRAZoHoDetailsSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetNonBudgetaryKRAZoHoDetailsSuccess: function (oData) {
                // sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("KRAforZoHoMDL").setData(oData.results);
                that.getView().getModel("ViewModel").setProperty("/KRAforZoHoRowcount", oData.results.length);
                var ZoHoMaxMarks = 0, ZoHoAchievedMarks = 0;
                for (var i = 0; i < oData.results.length; i++) {
                    if (oData.results[i].TargetAlloted !== 'NA') {
                        ZoHoMaxMarks = ZoHoMaxMarks + Number(oData.results[i].MaxMarks);
                        ZoHoAchievedMarks = ZoHoAchievedMarks + Number(oData.results[i].MarksAlloted);
                    }
                }
                if (oData.results.length > 0) {
                    ViewModel.setProperty("/TableVisibility/KRAforZoHo", true);
                    ViewModel.setProperty("/TableVisibility/KRAforBo2", true); // added on 05-05-2026 by Ram
                }
                ViewModel.setProperty("/ZoHoAchievedMarks", ZoHoAchievedMarks.toString());
                ViewModel.setProperty("/ZoHoMaxMarks", ZoHoMaxMarks.toString());

            },

            // Business Dimension for Zo & Ho details
            // fnGetBusinessDimensionforZoHoDetails: function (iPernr, FYStartDate, FYEndDate, FormatType, Cadre, Office) {
            fnGetBusinessDimensionforZoHoDetails: function (FormatType) {
                var oBackEndModel = that.getOwnerComponent().getModel();
                var startDate = new Date(FYStartDate);
                var endDate = new Date(FYEndDate);
                var DateStart = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30);
                var DateEnd = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30);
                // sap.ui.core.BusyIndicator.show();
                // var aFilters = [];
                // var startDate = new Date(FYStartDate);
                // var endDate = new Date(FYEndDate);
                // aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
                // aFilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30)));
                // aFilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));
                // aFilters.push(new sap.ui.model.Filter("FormatType", sap.ui.model.FilterOperator.EQ, FormatType));
                // aFilters.push(new sap.ui.model.Filter("Cadre", sap.ui.model.FilterOperator.EQ, Cadre));
                // aFilters.push(new sap.ui.model.Filter("Office", sap.ui.model.FilterOperator.EQ, Office));

                // oBackEndModel.read("/BusinessDimensionSet()", {
                //     filters: aFilters,
                //     success: (that._fGetBusinessDimensionforZoHoDetailsSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

                oBackEndModel.callFunction("/FetchBusinessDimensions", {
                    urlParameters: {
                        Pernr: iPernr,
                        FisicalYearBegda: DateStart,
                        FisicalYearEndda: DateEnd,
                        FormatType: FormatType,
                        RequestId: decodeURIComponent(sReqId)
                    },
                    success: (that._fGetBusinessDimensionforZoHoDetailsSuccess),
                    error: (that._fBackEndInvocationError)
                });
                ViewModel.setProperty("/BusyBusinessDimZoHo", false);
            },

            _fGetBusinessDimensionforZoHoDetailsSuccess: function (oData) {
                // sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("BusinessDimensionforZoHoMDL").setData(oData.results);
                if (oData.results.length > 0) {
                    ViewModel.setProperty("/TableVisibility/BusinessDimensionforZoHo", true);
                }
                that.getView().getModel("ViewModel").setProperty("/BDforZoHoRowcount", oData.results.length);
            },

            // KRA for BO Details
            // fnGetKRAforBoDetails: function (iPernr, FYStartDate, FYEndDate, FormatType, Cadre, Office) {
            fnGetKRAforBoDetails: function (FormatType) {
                var oBackEndModel = that.getOwnerComponent().getModel();
                var aFilters = [];
                var startDate = new Date(FYStartDate);
                var endDate = new Date(FYEndDate);

                // added by Ram on 16-05-2026
                  var oDate = startDate;
                  var yyyy = oDate.getFullYear();
                  var mm = String(oDate.getMonth() + 1).padStart(2, "0");
                  var dd = String(oDate.getDate()).padStart(2, "0");
                //   var oHeaderData = oHeaderMDL.getData();
                //   var sBranchCode = oHeaderData.BranchCode || oHeaderData.OfficeCode || "";
                //   var sParentId = sBranchCode + yyyy + mm + dd;
                // -------------End------------------

                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
                aFilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30)));
                aFilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));
                // aFilters.push(new sap.ui.model.Filter("FormatType", sap.ui.model.FilterOperator.EQ, FormatType));
                // aFilters.push(new sap.ui.model.Filter("Cadre", sap.ui.model.FilterOperator.EQ, Cadre));
                // aFilters.push(new sap.ui.model.Filter("Office", sap.ui.model.FilterOperator.EQ, Office));

                var oTable3 = that.byId("idKRABo1"); // added by ram on 12-05-2026
                var oTable = that.getView().byId("idKRABo");
                oTable.bindAggregation("rows", {
                    path: '/OfficerBudgetaryKRASet',
                    filters: aFilters,
                    parameters: {
                        countMode: 'Inline',
                        numberOfExpandedLevels: 1
                    }
                });

                  // added by Ram on 11-05-2026
                //  oTable3.bindAggregation("rows", {
                //     path: '/OfficerBudgetaryKRASet',
                //     filters: aFilters,
                //     parameters: {
                //         countMode: 'Inline',
                //         numberOfExpandedLevels: 1
                //     }
                // });

                // Added by Ram on 16-05-2026

                // aFilters.push(new sap.ui.model.Filter("ParentId", sap.ui.model.FilterOperator.EQ, sParentId)); // added by Ram on 16-05-2026
                

                 oBackEndModel.read("/OfficerBudgetaryKRASet", {
                   filters: aFilters,
                   success: function (oData) {
                     if (!oData.results || oData.results.length === 0) {
                    //    sap.m.MessageBox.information("No Budgetary KRA data returned");
                         //   oViewModel.setProperty("/BusyKRABo", false);
                        return;
                    }

                    var oJsonModel = new sap.ui.model.json.JSONModel(oData.results);
                      oTable3.setModel(oJsonModel);
                      oTable3.bindRows("/");
                      oTable3.setVisibleRowCount(Math.min(oData.results.length, 10));
                      oTable3.setMinAutoRowCount(5);
          },
          error: function () {
            // oViewModel.setProperty("/BusyKRABo", false);
            sap.m.MessageBox.error("Error fetching Budgetary KRA");
          }
        });         
                
        // --------------End--------------------

                ViewModel.setProperty("/TableVisibility/KRAforBo3", true); // Added by Ram on 12-05-2026
                ViewModel.setProperty("/TableVisibility/KRAforBo", true);
                ViewModel.setProperty("/BusyKRABo", false);
            },

            // Business Dimensions BO Details

            // fnGetBusinessDimforBoDetails: function (iPernr, FYStartDate, FYEndDate, FormatType, Cadre, Office) {
            fnGetBusinessDimforBoDetails: function (FormatType) {
                var oBackEndModel = that.getOwnerComponent().getModel();
                var startDate = new Date(FYStartDate);
                var endDate = new Date(FYEndDate);
                var DateStart = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30);
                var DateEnd = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30);
                // sap.ui.core.BusyIndicator.show();
                // var aFilters = [];
                // var startDate = new Date(FYStartDate);
                // var endDate = new Date(FYEndDate);
                // aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
                // aFilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30)));
                // aFilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));
                // aFilters.push(new sap.ui.model.Filter("FormatType", sap.ui.model.FilterOperator.EQ, FormatType));
                // aFilters.push(new sap.ui.model.Filter("Cadre", sap.ui.model.FilterOperator.EQ, Cadre));
                // aFilters.push(new sap.ui.model.Filter("Office", sap.ui.model.FilterOperator.EQ, Office));

                // oBackEndModel.read("/BusinessDimensionSet()", {
                //     filters: aFilters,
                //     success: (that._fGetBusinessDimensionforBoDetailsSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

                oBackEndModel.callFunction("/FetchBusinessDimensions", {
                    urlParameters: {
                        Pernr: iPernr,
                        FisicalYearBegda: DateStart,
                        FisicalYearEndda: DateEnd,
                        FormatType: FormatType,
                        RequestId: decodeURIComponent(sReqId)
                    },
                    success: (that._fGetBusinessDimensionforBoDetailsSuccess),
                    error: (that._fBackEndInvocationError)
                });
                ViewModel.setProperty("/BusyBusinessDimBo", false);
            },

            _fGetBusinessDimensionforBoDetailsSuccess: function (oData) {
                // sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("BusinessDimensionforBoMDL").setData(oData.results);
                if (oData.results.length > 0) {
                    ViewModel.setProperty("/TableVisibility/BusinessDimforBo", true);
                }
                that.getView().getModel("ViewModel").setProperty("/BDforBoRowcount", oData.results.length);

            },

            // KRA for ZM & BM details
            // fnGetKRAforZmBmDetails: function (iPernr, FYStartDate, FYEndDate, FormatType, Cadre, Office) {
            fnGetKRAforZmBmDetails: function (FormatType) {
                var oBackEndModel = that.getOwnerComponent().getModel();
                ViewModel.setProperty("/BusyKRAZmBm", true);
                var aFilters = [];
                var startDate = new Date(FYStartDate);
                var endDate = new Date(FYEndDate);
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
                aFilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30)));
                aFilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));
                // aFilters.push(new sap.ui.model.Filter("FormatType", sap.ui.model.FilterOperator.EQ, FormatType));
                // aFilters.push(new sap.ui.model.Filter("Cadre", sap.ui.model.FilterOperator.EQ, Cadre));
                // aFilters.push(new sap.ui.model.Filter("Office", sap.ui.model.FilterOperator.EQ, Office));

                var oTable = that.getView().byId("idKRAZmBm");
              
              // Commented by Ram on 19-05-2026 as this method gives the repeated data on table
                // oTable.bindAggregation("rows", {
                //     path: '/ManagerBudgetaryKRASet',
                //     filters: aFilters,
                //     parameters: {
                //         countMode: 'Inline',
                //         numberOfExpandedLevels: 1
                //     }
                // });
                // ----------End-----------------

                //Added by Ram on 19-05-2026
             oBackEndModel.read("/ManagerBudgetaryKRASet", {
                   filters: aFilters,
                   success: function (oData) {
                     if (!oData.results || oData.results.length === 0) {
                       sap.m.MessageBox.information("Budgetary Business Dimension data returned");
                         //   oViewModel.setProperty("/BusyKRABo", false);
                        return;
                    }

                    var oJsonModel = new sap.ui.model.json.JSONModel(oData.results);
                      oTable.setModel(oJsonModel);
                      oTable.bindRows("/");
                      oTable.setVisibleRowCount(Math.min(oData.results.length, 10));
                      oTable.setMinAutoRowCount(5);
               },
                    error: function () {
                     // oViewModel.setProperty("/BusyKRABo", false);
                     sap.m.MessageBox.error("Error fetching Budgetary Business Dimension");
                      }
                  }); 

        //-----------End-----------------
                ViewModel.setProperty("/TableVisibility/KRAforZmBm", true);
                ViewModel.setProperty("/BusyKRAZmBm", false);
            },

            // Managerial Dimension Get Call 
            // fnGetManagerialDimDetails: function (iPernr, FYStartDate, FYEndDate, FormatType, Cadre, Office) {
            fnGetManagerialDimDetails: function (FormatType) {
                var oBackEndModel = that.getOwnerComponent().getModel();
                var startDate = new Date(FYStartDate);
                var endDate = new Date(FYEndDate);
                var DateStart = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30);
                var DateEnd = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30);
                // sap.ui.core.BusyIndicator.show();
                // var aFilters = [];
                // var startDate = new Date(FYStartDate);
                // var endDate = new Date(FYEndDate);
                // aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
                // aFilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30)));
                // aFilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));
                // aFilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, decodeURIComponent(sReqId)));
                // aFilters.push(new sap.ui.model.Filter("FormatType", sap.ui.model.FilterOperator.EQ, FormatType));
                // aFilters.push(new sap.ui.model.Filter("Cadre", sap.ui.model.FilterOperator.EQ, Cadre));
                // aFilters.push(new sap.ui.model.Filter("Office", sap.ui.model.FilterOperator.EQ, Office));
                // oBackEndModel.read("/ManagerialDimensionSet()", {
                //     filters: aFilters,
                //     success: (that._fGetManagerialDimensionSetDetailsSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

                oBackEndModel.callFunction("/FetchManagerialDimensions", {
                    urlParameters: {
                        Pernr: iPernr,
                        FisicalYearBegda: DateStart,
                        FisicalYearEndda: DateEnd,
                        FormatType: FormatType,
                        RequestId: decodeURIComponent(sReqId)
                    },
                    success: (that._fGetManagerialDimensionSetDetailsSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            // Managerial Dimension Details Success
            _fGetManagerialDimensionSetDetailsSuccess: function (oData) {
                // sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("ManagerialDimensionMDL").setData(oData.results);
                that.getView().getModel("ViewModel").setProperty("/MDRowcount", oData.results.length);
                var ManagerialMaxMarks = 0, ManagerialAchievedMarks = 0;
                for (var i = 0; i < oData.results.length; i++) {
                    if (oData.results[i].TargetAlloted !== 'NA') {
                        ManagerialMaxMarks = ManagerialMaxMarks + Number(oData.results[i].MaxMarks);
                        ManagerialAchievedMarks = ManagerialAchievedMarks + Number(oData.results[i].MarksAlloted);
                    }
                }
                // if (oData.results[i].TargetAlloted !== 'NA') {
                //     ZoHoMaxMarks = ZoHoMaxMarks + Number(oData.results[i].MaxMarks);
                //     ZoHoAchievedMarks = ZoHoAchievedMarks + Number(oData.results[i].MarksAlloted);
                // }
                ViewModel.setProperty("/ManagerialAchievedMarks", ManagerialAchievedMarks.toString());
                ViewModel.setProperty("/ManagerialMaxMarks", ManagerialMaxMarks.toString());
            },

            // Value Help For KRA for ZoHo
            onPressValueHelp: function (oEvent) {
                if (!that.ValueHelpDialog) {
                    that.ValueHelpDialog = sap.ui.xmlfragment("ValueHelpDialog",
                        "zappraisalappr.Fragment.TargetCriteria", that);
                    that.getView().addDependent(that.ValueHelpDialog);
                }
                that.ValueHelpDialog.open();

                var sRowID = oEvent.getSource().oParent.sId.split('-')[oEvent.getSource().oParent.sId.split('-').length - 1];
                iTableRowIndex = Number(sRowID.slice(3));

                ParameterCode = KRAforZoHoMDL.oData[iTableRowIndex].SubParameterCode;
                ViewModel.setProperty("/CurrentTable", oEvent.getSource().oParent.mAggregations.cells[0].mBindingInfos.text.parts[0].model);
                that.fGetTargetCriteria();
            },

            fGetTargetCriteria: function () {
                var oBackEndModel = that.getOwnerComponent().getModel();
                oBackEndModel.callFunction("/TargetCriteria", {
                    urlParameters: {
                        Pernr: iPernr,
                        FisicalYearBegda: FYStartDate,
                        FisicalYearEndda: FYEndDate,
                        ParameterCode: ParameterCode,
                        DimensionType: DimensionTypeforKRA
                    },
                    success: function (oData, response) {
                        KRAforZoHoValueMDL.setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                })
            },

            onPressTargetCriteria: function (oEvent) {
                changeFlag = true;
                SaveFlag = false;
                if (ViewModel.oData.CurrentTable == "KRAforZoHoMDL") {
                    KRAforZoHoMDL.oData[iTableRowIndex].MarksAlloted = oEvent.getSource().getBindingContext("KRAforZoHoValueMDL").getProperty("Key");
                    KRAforZoHoMDL.oData[iTableRowIndex].TargetAlloted = oEvent.getSource().getBindingContext("KRAforZoHoValueMDL").getProperty("Value1");
                    KRAforZoHoMDL.oData[iTableRowIndex].TargetDescriptionAlloted = oEvent.getSource().getBindingContext("KRAforZoHoValueMDL").getProperty("Value");
                    var ZoHoMaxMarks = 0, ZoHoAchievedMarks = 0;
                    for (var i = 0; i < KRAforZoHoMDL.oData.length; i++) {
                        KRAforZoHoMDL.oData[i].RequestId = decodeURIComponent(sReqId);
                        if (KRAforZoHoMDL.oData[i].TargetAlloted !== 'NA') {
                            ZoHoMaxMarks = ZoHoMaxMarks + Number(KRAforZoHoMDL.oData[i].MaxMarks);
                            ZoHoAchievedMarks = ZoHoAchievedMarks + Number(KRAforZoHoMDL.oData[i].MarksAlloted);
                        }
                    }
                    ViewModel.setProperty("/ZoHoMaxMarks", ZoHoMaxMarks.toString());
                    ViewModel.setProperty("/ZoHoAchievedMarks", ZoHoAchievedMarks.toString());
                }
                if (ViewModel.oData.CurrentTable == "ManagerialDimensionMDL") {
                    ManagerialDimensionMDL.oData[iTableRowIndex].MarksAlloted = oEvent.getSource().getBindingContext("KRAforZoHoValueMDL").getProperty("Key");
                    ManagerialDimensionMDL.oData[iTableRowIndex].TargetAlloted = oEvent.getSource().getBindingContext("KRAforZoHoValueMDL").getProperty("Value1");
                    ManagerialDimensionMDL.oData[iTableRowIndex].TargetDescriptionAlloted = oEvent.getSource().getBindingContext("KRAforZoHoValueMDL").getProperty("Value");
                    var ManagerialAchievedMarks = 0, ManagerialMaxMarks = 0;
                    for (var i = 0; i < ManagerialDimensionMDL.oData.length; i++) {
                        if (ManagerialDimensionMDL.oData[i].TargetAlloted !== 'NA') {
                            ManagerialMaxMarks = ManagerialMaxMarks + Number(ManagerialDimensionMDL.oData[i].MaxMarks)
                            ManagerialAchievedMarks = ManagerialAchievedMarks + Number(ManagerialDimensionMDL.oData[i].MarksAlloted);
                        }
                    }
                    ViewModel.setProperty("/ManagerialMaxMarks", ManagerialMaxMarks.toString());
                    ViewModel.setProperty("/ManagerialAchievedMarks", ManagerialAchievedMarks.toString());
                }

                KRAforZoHoMDL.refresh();
                ManagerialDimensionMDL.refresh();
                that.ValueHelpDialog.destroy();
                that.ValueHelpDialog = null;
            },

            // Value Help for Managerial Dimension
            onPressValueHelp1: function (oEvent) {
                if (!that.ValueHelpDialog) {
                    that.ValueHelpDialog = sap.ui.xmlfragment("ValueHelpDialog",
                        "zappraisalappr.Fragment.TargetCriteria", that);
                    that.getView().addDependent(that.ValueHelpDialog);
                }
                that.ValueHelpDialog.open();

                var sRowID = oEvent.getSource().oParent.sId.split('-')[oEvent.getSource().oParent.sId.split('-').length - 1];
                iTableRowIndex = Number(sRowID.slice(3));

                // iTableRowIndex = Number(oEvent.getSource().oParent.sId.charAt(oEvent.getSource().oParent.sId.length - 1));
                ParameterCode = ManagerialDimensionMDL.oData[iTableRowIndex].ParameterCode;
                ViewModel.setProperty("/CurrentTable", oEvent.getSource().oParent.mAggregations.cells[0].mBindingInfos.text.parts[0].model);
                that.fGetTargetCriteriaforManagerial();
            },

            fGetTargetCriteriaforManagerial: function () {
                var oBackEndModel = that.getOwnerComponent().getModel();
                oBackEndModel.callFunction("/TargetCriteria", {
                    urlParameters: {
                        Pernr: iPernr,
                        FisicalYearBegda: FYStartDate,
                        FisicalYearEndda: FYEndDate,
                        ParameterCode: ParameterCode,
                        DimensionType: DimensionTypeforManagerial
                    },
                    success: function (oData, response) {
                        KRAforZoHoValueMDL.setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                })
            },
            onDialogClose: function () {
                that.ValueHelpDialog.destroy();
                that.ValueHelpDialog = null;
            },

            // Self Appraisal Tab details
            fnGetSelfAppraisal: function () {
                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();
                var aFilters = [];
                var startDate = new Date(FYStartDate);
                var endDate = new Date(FYEndDate);
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
                aFilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, decodeURIComponent(sReqId)));
                aFilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30)));
                aFilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));

                // Self Appraisal Sum Details

                var SelfAppraisalSum = "Pernr=" + iPernr + ",RequestId='" + sReqId + "',FiscalYearBegda=datetime'" + encodeURIComponent(FYStartDate) + "',FiscalYearEndda=datetime'" + encodeURIComponent(FYEndDate) + "'";
                oBackEndModel.read("/SelfAppraisalSumSet(" + SelfAppraisalSum + ")", {
                    urlParameters: {
                        "$expand": "Attachments"
                    },
                    success: this._fGetSelfAppraisalSumInfoSuccess,
                    error: this._fBackEndInvocationError
                });


                // Self Appraisal Comments Details
                oBackEndModel.read("/SelfAppraisalComSet()", {
                    filters: aFilters,
                    success: (that._fGetSelfAppraisalComInfoSuccess),
                    error: (that._fBackEndInvocationError)
                });

                //Training Requirement for Training Category
                // oBackEndModel.callFunction("/FetchSelfApprTraining", {
                //     urlParameters: {
                //         Pernr: iPernr,
                //         FisicalYearBegda: startDate,
                //         FisicalYearEndda: endDate,
                //     },
                //     success: function (oData, response) {
                //         Trainingcl.setData(oData.results);
                //     },
                //     error: (that._fBackEndInvocationError)
                // });

                oBackEndModel.read("/TrainingNeedSet()", {
                    filters: aFilters,
                    success: (that._fGetTrainingNeedsInfoSuccess),
                    error: (that._fBackEndInvocationError)
                });
                oBackEndModel.read("/TrainingNeedAprSet()", {
                    filters: aFilters,
                    success: (that._fGetTrainingNeedsInfoAprSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetTrainingNeedsInfoAprSuccess: function (oData) {
                that.getView().getModel("TrainingMDL1").setData(oData.results);
            },

            // Self Appraisal Sum
            _fGetSelfAppraisalSumInfoSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("SelfAppraisalSumMDL").setData(oData);
                // Self Appraisee Attachment 
                oData.Attachments.results = oData.Attachments.results.filter(oAttachItem => oAttachItem.AttachSection === '01');
                that.getView().getModel("SelfAppraisalAttachmentMDL").setData(oData.Attachments.results);
            },

            // Self Appraisal Comments 
            _fGetSelfAppraisalComInfoSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("SelfAppraisalComMDL").setData(oData.results);
                that.getView().getModel("ViewModel").setProperty("/selfAppraisalRowcount", oData.results.length);
            },

            // Self Appraisaee Attachmnet Open
            onAttachItemOpen: function (oEvent) {
                var sMediaSrc = oEvent.getSource().getBindingContext("SelfAppraisalAttachmentMDL").getObject().__metadata.media_src;
                var sAttachmentURI = sMediaSrc.substring(sMediaSrc.indexOf("/sap/"), sMediaSrc.length);
                window.open(sAttachmentURI);
            },

            // Login Visible of Row in Authority Feedback tab
            fnVisibilityofRow: function () {

                switch (true) {
                    case ReportingPernr === iLoginPernr && iCurrentApprovalLevel === 1 && sLoginAuthority == "REPORTING":
                        sActiveScreenType = "Reporting Authority";
                        ViewModel.setProperty("/reportingAuthority/editable", false);
                        ViewModel.setProperty("/reportingAuthority/editable1", true);
                        ViewModel.setProperty("/reportingAuthority/edit", true);
                        ViewModel.setProperty("/footer/enabled", true);
                        ViewModel.setProperty("/Authority/uploadButtonInvisible", false);
                        break;
                    case ReviewingPernr === iLoginPernr && iCurrentApprovalLevel === 2 && sLoginAuthority == "REVIEWING":
                        sActiveScreenType = "Reviewing Authority";
                        ViewModel.setProperty("/reviewingAuthority/editable", true);
                        ViewModel.setProperty("/reportingAuthority/edit", false);
                        if (that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == "ObjectPageSection2" ||
                            that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == "ObjectPageSection4") {
                            ViewModel.setProperty("/footer/enabled", false);
                            that.getView().getModel("oGlobalModel").setProperty("/Save", false);
                        } else {
                            ViewModel.setProperty("/footer/enabled", true);
                        }
                        ViewModel.setProperty("/Authority/uploadButtonInvisible", false);
                        break;
                    case AcceptingPernr === iLoginPernr && iCurrentApprovalLevel === 3 && sLoginAuthority == "ACCEPTING":
                        sActiveScreenType = "Accepting Authority";
                        ViewModel.setProperty("/acceptingAuthority/editable", true);
                        ViewModel.setProperty("/reportingAuthority/edit", false);
                        if (that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == "ObjectPageSection2" ||
                            that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == "ObjectPageSection4") {
                            ViewModel.setProperty("/footer/enabled", false);
                            that.getView().getModel("oGlobalModel").setProperty("/Save", false);
                        } else {
                            ViewModel.setProperty("/footer/enabled", true);
                        }
                        // ViewModel.setProperty("/footer/enabled", true);
                        ViewModel.setProperty("/Authority/uploadButtonInvisible", false);
                        break;
                }

                if (iLoginPernr === AcceptingPernr && sLoginAuthority == "ACCEPTING") {
                    ViewModel.setProperty("/reportingAuthority/visible", true);
                    ViewModel.setProperty("/reviewingAuthority/visible", true);
                    ViewModel.setProperty("/acceptingAuthority/visible", true);
                    ViewModel.setProperty("/reportingAuthority/edit", false);
                    ViewModel.setProperty("/summaryWidth/reporting", '10%');
                    ViewModel.setProperty("/summaryWidth/reviewing", '10%');
                    ViewModel.setProperty("/summaryWidth/accepting", '10%');
                    ViewModel.setProperty("/authorityCommentWidth/reporting", '26.6%');
                    ViewModel.setProperty("/authorityCommentWidth/reviewing", '26.6%');
                    ViewModel.setProperty("/authorityCommentWidth/accepting", '26.6%');
                    // that.getView().getModel("oGlobalModel").setProperty("/Save", true);
                    // that.getView().getModel("oGlobalModel").setProperty("/Submit", true);
                }

                if (iLoginPernr === ReviewingPernr && sLoginAuthority == "REVIEWING") {
                    ViewModel.setProperty("/reportingAuthority/visible", true);
                    ViewModel.setProperty("/reviewingAuthority/visible", true);
                    ViewModel.setProperty("/reportingAuthority/edit", false);
                    ViewModel.setProperty("/summaryWidth/reporting", '15%');
                    ViewModel.setProperty("/summaryWidth/reviewing", '15%');
                    ViewModel.setProperty("/authorityCommentWidth/reporting", '40%');
                    ViewModel.setProperty("/authorityCommentWidth/reviewing", '40%');

                }

                // Reviewing Tab Visible
                if (ReportingPernr === iLoginPernr && iCurrentApprovalLevel === 3 && sLoginAuthority == "REVIEWING") {
                    ViewModel.setProperty("/reportingAuthority/visible", true);
                    ViewModel.setProperty("/reportingAuthority/edit", false);
                    ViewModel.setProperty("/summaryWidth/reporting", '30%');
                    ViewModel.setProperty("/authorityCommentWidth/reporting", '80%');
                    that.getView().getModel("oGlobalModel").setProperty("/Submit", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Save", false);
                    ViewModel.setProperty("/Authority/uploadButtonInvisible", false);
                }

                // Reporting Tab Visible
                if (iLoginPernr === ReportingPernr && sLoginAuthority == "REPORTING") {
                    ViewModel.setProperty("/reportingAuthority/visible", true);
                    ViewModel.setProperty("/summaryWidth/reporting", '30%');
                    ViewModel.setProperty("/authorityCommentWidth/reporting", '80%');
                }

                // Reporting Tab Visible according to current Approver
                if (ReportingPernr === iLoginPernr && iCurrentApprovalLevel === 2 && sLoginAuthority == "REPORTING" || ReportingPernr === iLoginPernr && iCurrentApprovalLevel === 3 && sLoginAuthority == "REPORTING") {
                    ViewModel.setProperty("/reportingAuthority/visible", true);
                    ViewModel.setProperty("/reportingAuthority/edit", false);
                    ViewModel.setProperty("/summaryWidth/reporting", '30%');
                    ViewModel.setProperty("/authorityCommentWidth/reporting", '80%');
                    that.getView().getModel("oGlobalModel").setProperty("/Submit", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Save", false);
                }

                // Closed Request 
                if (StatusField == "10") {
                    ViewModel.setProperty("/reportingAuthority/editable", false);
                    ViewModel.setProperty("/reportingAuthority/editable1", false);
                    ViewModel.setProperty("/reportingAuthority/edit", false);
                    ViewModel.setProperty("/footer/enabled", false);
                    ViewModel.setProperty("/Authority/uploadButtonInvisible", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Submit", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Save", false);
                }

                //Non Budgetary Tab Visible for approver 2
                if (that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == 'ObjectPageSection21' && iCurrentApprovalLevel === 2) {
                    that.getView().getModel("oGlobalModel").setProperty("/Save", false);
                    ViewModel.setProperty("/reportingAuthority/edit", false);
                    ViewModel.setProperty("/reportingAuthority/editable1", false);
                }

                //Non Budgetary Tab Visible for approver 3
                if (that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == 'ObjectPageSection21' && iCurrentApprovalLevel === 3) {
                    that.getView().getModel("oGlobalModel").setProperty("/Save", false);
                    ViewModel.setProperty("/reportingAuthority/edit", false);
                    ViewModel.setProperty("/reportingAuthority/editable1", false);
                }

                // Budgetary Tab Visible for approver 2
                if (that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == 'ObjectPageSection2' && iCurrentApprovalLevel === 2) {
                    that.getView().getModel("oGlobalModel").setProperty("/Save", false);
                    ViewModel.setProperty("/reportingAuthority/edit", false);
                    ViewModel.setProperty("/reportingAuthority/editable1", false);
                }

                // Budgetary Tab Visible for approver 3
                if (that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == 'ObjectPageSection2' && iCurrentApprovalLevel === 3) {
                    that.getView().getModel("oGlobalModel").setProperty("/Save", false);
                    ViewModel.setProperty("/reportingAuthority/edit", false);
                    ViewModel.setProperty("/reportingAuthority/editable1", false);
                    ViewModel.setProperty("/Authority/uploadButtonInvisible", true);
                }

                // Self appraisal tab visible for 2
                if (that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == 'ObjectPageSection4' && iCurrentApprovalLevel === 3) {
                    that.getView().getModel("oGlobalModel").setProperty("/Save", false);
                    ViewModel.setProperty("/reportingAuthority/edit", false);
                    ViewModel.setProperty("/reportingAuthority/editable1", false);
                }

                // Authority Feedback tab visible for ACCEPTING
                if (that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == 'ObjectPageSection6' && iCurrentApprovalLevel === 3 && sLoginAuthority == "ACCEPTING") {
                    that.getView().getModel("oGlobalModel").setProperty("/Save", true);
                    that.getView().getModel("oGlobalModel").setProperty("/Submit", true);
                }
                // Authority Feedback tab visible for REVIEWING
                if (that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == 'ObjectPageSection6' && iCurrentApprovalLevel === 3 && sLoginAuthority == "REVIEWING") {
                    that.getView().getModel("oGlobalModel").setProperty("/Save", false);
                    that.getView().getModel("oGlobalModel").setProperty("/Submit", false);
                }


                // switch (iLoginPernr) {
                //     case AcceptingPernr:
                //         ViewModel.setProperty("/reportingAuthority/visible", true);
                //         ViewModel.setProperty("/reviewingAuthority/visible", true);
                //         ViewModel.setProperty("/acceptingAuthority/visible", true);
                //         ViewModel.setProperty("/summaryWidth/reporting", '10%');
                //         ViewModel.setProperty("/summaryWidth/reviewing", '10%');
                //         ViewModel.setProperty("/summaryWidth/accepting", '10%');
                //         ViewModel.setProperty("/authorityCommentWidth/reporting", '26.6%');
                //         ViewModel.setProperty("/authorityCommentWidth/reviewing", '26.6%');
                //         ViewModel.setProperty("/authorityCommentWidth/accepting", '26.6%');
                //         // if (AcceptingPernr == iCurrentApprovalPernr) {
                //         //     sActiveScreenType = "Accepting Authority";
                //         //     ViewModel.setProperty("/acceptingAuthority/editable", true);
                //         //     if (that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == "ObjectPageSection2") {
                //         //         ViewModel.setProperty("/footer/enabled", false);
                //         //     } else {
                //         //         ViewModel.setProperty("/footer/enabled", true);
                //         //     }
                //         //     // ViewModel.setProperty("/footer/enabled", true);
                //         //     ViewModel.setProperty("/Authority/uploadButtonInvisible", false);
                //         //     // ViewModel.setProperty("/Attachment/editable", true);
                //         // }
                //         break;
                //         case ReviewingPernr:
                //             ViewModel.setProperty("/reportingAuthority/visible", true);
                //             ViewModel.setProperty("/reviewingAuthority/visible", true);
                //             ViewModel.setProperty("/summaryWidth/reporting", '15%');
                //             ViewModel.setProperty("/summaryWidth/reviewing", '15%');
                //             ViewModel.setProperty("/authorityCommentWidth/reporting", '40%');
                //             ViewModel.setProperty("/authorityCommentWidth/reviewing", '40%');
                //             // if (ReviewingPernr == iCurrentApprovalPernr) {
                //             //     sActiveScreenType = "Reviewing Authority";
                //             //     ViewModel.setProperty("/reviewingAuthority/editable", true);
                //             //     if (that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == "ObjectPageSection2") {
                //             //         ViewModel.setProperty("/footer/enabled", false);
                //             //     } else {
                //             //         ViewModel.setProperty("/footer/enabled", true);
                //             //     }
                //             //     // ViewModel.setProperty("/footer/enabled", true);
                //             //     ViewModel.setProperty("/Authority/uploadButtonInvisible", false);
                //             //     // ViewModel.setProperty("/Attachment/editable", true);
                //             // }
                //             break;
                //             case ReportingPernr:
                //                 ViewModel.setProperty("/reportingAuthority/visible", true);
                //                 ViewModel.setProperty("/summaryWidth/reporting", '30%');
                //                 ViewModel.setProperty("/authorityCommentWidth/reporting", '80%');
                //                 // if (ReportingPernr == iCurrentApprovalPernr ) {
                //                 //     sActiveScreenType = "Reporting Authority";
                //                 //     ViewModel.setProperty("/reportingAuthority/editable", true);
                //                 //     ViewModel.setProperty("/footer/enabled", true);
                //                 //     ViewModel.setProperty("/Authority/uploadButtonInvisible", false);
                //                 //     // ViewModel.setProperty("/Attachment/editable", true);

                //                 // }
                //                 break;
                //     default:
                //         break;
                // }

                // ViewModel.setProperty("/Authority/busy", true);
                // ViewModel.setProperty("/Authority/delay", 0);

                // if (iLoginPernr == ReportingPernr) {
                //     ViewModel.setProperty("/Selfppraisal/ReportingComment", true);
                //     ViewModel.setProperty("/Authority/visibleReporting", true);
                //     ViewModel.setProperty("/Authority/visibleReviewing", false);
                //     ViewModel.setProperty("/Authority/visibleAccepting", false);

                // }
                // if (iLoginPernr == ReviewingPernr) {
                //     ViewModel.setProperty("/Budgetary/kRAZoHoEditable", false);
                //     ViewModel.setProperty("/Budgetary/mangaerialDimEditable", false);
                //     ViewModel.setProperty("/Selfppraisal/ReportingComment", false);
                //     ViewModel.setProperty("/Authority/visibleReporting", true);
                //     ViewModel.setProperty("/Authority/visibleReviewing", true);
                //     ViewModel.setProperty("/Authority/visibleAccepting", false);
                //     ViewModel.setProperty("/Authority/AuthorityAttachment", true);
                //     that.getView().byId("idSave").setEnabled(true);
                //     that.getView().byId("idSubmit").setEnabled(true);
                // }
                // if (iLoginPernr == AcceptingPernr) {
                //     ViewModel.setProperty("/Budgetary/kRAZoHoEditable", false);
                //     ViewModel.setProperty("/Budgetary/mangaerialDimEditable", false);
                //     ViewModel.setProperty("/Selfppraisal/ReportingComment", false);
                //     ViewModel.setProperty("/Authority/visibleReporting", true);
                //     ViewModel.setProperty("/Authority/visibleReviewing", true);
                //     ViewModel.setProperty("/Authority/visibleAccepting", true);
                //     ViewModel.setProperty("/Authority/AuthorityAttachment", true);
                //     that.getView().byId("idSave").setEnabled(true);
                //     that.getView().byId("idSubmit").setEnabled(true);
                // }
            },

            // Authority FeedBack Tab Details 
            _fGetAuthorityRequestDetails: function (FormatType, Office) {
                var oBackEndModel = that.getOwnerComponent().getModel();
                that.fnVisibilityofRow();
                sap.ui.core.BusyIndicator.show();
                var aFilters = [];
                var startDate = new Date(FYStartDate);
                var endDate = new Date(FYEndDate);
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
                aFilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, decodeURIComponent(sReqId)));
                aFilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30)));
                aFilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));
                // aFilters.push(new sap.ui.model.Filter("FormatType", sap.ui.model.FilterOperator.EQ, FormatType));
                // aFilters.push(new sap.ui.model.Filter("Office", sap.ui.model.FilterOperator.EQ, Office));

                //Authority Feedback Authority Summary Details

                oBackEndModel.read("/OverallSummarySet()", {
                    filters: aFilters,
                    success: (that._fGetOverallSummaryInfoSuccess),
                    error: (that._fBackEndInvocationError)
                });

                //Authority Feedback  Comment Details 
                oBackEndModel.read("/CommentSet()", {
                    filters: aFilters,
                    success: (that._fGetCommentInfoSuccess),
                    error: (that._fBackEndInvocationError)
                });

                that.fnGetAttachments();
            },

            // Summary of Self Appraisee Success
            _fGetOverallSummaryInfoSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("OverallSummaryMDL").setData(oData.results);

                that.getView().getModel("ViewModel").setProperty("/SummaryRowcount", oData.results.length);
                // that.fCalculationofMarks();
                MaxMarks = 0;
                ReportingMarks = 0;
                AchCalRepotingMarks = 0;
                AchCalReviewingMarks = 0;
                ReviewingMarks = 0;
                AchRepotingMarks = 0;
                AchReviewingMarks = 0;

                for (let i = 0; i < oData.results.length; i++) {
                    MaxMarks = MaxMarks + Number(oData.results[i].MaxMarks);
                    ReportingMarks = ReportingMarks + Number(oData.results[i].ReportingMarks);
                    ReviewingMarks = ReviewingMarks + Number(oData.results[i].ReviewingMarks);
                }

                // Calculation for Achived Marks for Reporting Marks
                AchCalRepotingMarks = (Number(ReportingMarks) / MaxMarks) * 100;
                AchRepotingMarks = (Math.round(AchCalRepotingMarks * 100) / 100);

                // // Calculation For Achived Marks for Review Marks 
                // AchCalReviewingMarks = (Number(ReviewingMarks) / MaxMarks) * 100;
                // AchReviewingMarks = (Math.round(AchCalReviewingMarks * 100) / 100);

                ViewModel.setProperty("/MaxMarks", MaxMarks.toString());
                ViewModel.setProperty("/ReportingMarks", ReportingMarks.toFixed(2).toString());
                // ViewModel.setProperty("/ReviewingMarks", ReviewingMarks.toString());

                AppraisalDetailsMDL.refresh();

                AppraisalDetailsMDL.setProperty("/ReportingMarks", AchRepotingMarks.toString());
                // AppraisalDetailsMDL.setProperty("/ReviewingMarks", AchReviewingMarks.toString());

                that.onChangeReviewing();
                // that.onChangeAccepting();
            },

            //Get call Quarterly 
            _fGetQuarterlyRequestDetails: function () {
                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                var aFilters = [];
                var startDate = new Date(FYStartDate);
                var endDate = new Date(FYEndDate);
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
                // aFilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, decodeURIComponent(sReqId)));
                aFilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30)));
                aFilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));
                // aFilters.push(new sap.ui.model.Filter("FormatType", sap.ui.model.FilterOperator.EQ, FormatType));
                // aFilters.push(new sap.ui.model.Filter("Office", sap.ui.model.FilterOperator.EQ, Office));

                oBackEndModel.read("/QuarterlyAppraisalSet()", {
                    filters: aFilters,
                    success: (that._fGetQuarterlyInfoSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            // Quarterly Success
            _fGetQuarterlyInfoSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("QuarterlyMDL").setData(oData.results);

                that.getView().getModel("ViewModel").setProperty("/QuarterRowcount", oData.results.length);
                // QuarterMaxMarks = 0;
                // QuarterAchMarks = 0;

                // for (let i = 0; i < oData.results.length; i++) {
                //     QuarterMaxMarks = QuarterMaxMarks + Number(oData.results[i].MaxMarks);
                //     QuarterAchMarks = QuarterAchMarks + Number(oData.results[i].AchievedMarks);
                // }

                // ViewModel.setProperty("/MaxMarks", QuarterMaxMarks.toString());
                // ViewModel.setProperty("/AchievedMarks", QuarterAchMarks.toString());

                QuarterlyMDL.refresh();
            },

            // Calculation for Reviewing
            onChangeReviewing: function (oEvent) {
                MaxMarks = 0;
                CalReviewMark = 0;
                var TotalMarks = 0;
                for (var i = 0; i < OverallSummaryMDL.oData.length; i++) {
                    if (OverallSummaryMDL.oData[i].ParameterCode == "BUS") {

                        if (Number(OverallSummaryMDL.oData[i].MaxMarks) < Number(OverallSummaryMDL.oData[i].ReviewingMarks)) {
                            OverallSummaryMDL.oData[i].ErrorStateRevmr = "Error";
                            sap.m.MessageBox.error("Enter marks less than or equal to Maximum Marks");
                            return;
                        }
                        else {
                            var ReviewBus = OverallSummaryMDL.oData[i].ReviewingMarks;
                            TotalMarks = TotalMarks + Number(ReviewBus);
                            OverallSummaryMDL.oData[i].ErrorStateRevmr = "None";
                        }
                    }
                    if (OverallSummaryMDL.oData[i].ParameterCode == "KRA") {
                        if (Number(OverallSummaryMDL.oData[i].MaxMarks) < Number(OverallSummaryMDL.oData[i].ReviewingMarks)) {
                            OverallSummaryMDL.oData[i].ErrorStateRevmr = "Error";
                            sap.m.MessageBox.error("Enter marks less than or equal to Maximum Marks");
                            return;
                        }
                        else {
                            var ReviewKRA = OverallSummaryMDL.oData[i].ReviewingMarks;
                            TotalMarks = TotalMarks + Number(ReviewKRA);
                            OverallSummaryMDL.oData[i].ErrorStateRevmr = "None";
                        }
                    }
                    if (OverallSummaryMDL.oData[i].ParameterCode == "MAN") {
                        if (Number(OverallSummaryMDL.oData[i].MaxMarks) < Number(OverallSummaryMDL.oData[i].ReviewingMarks)) {
                            OverallSummaryMDL.oData[i].ErrorStateRevmr = "Error";
                            sap.m.MessageBox.error("Enter marks less than or equal to Maximum Marks");
                            return;
                        }
                        else {
                            var ReviewMan = OverallSummaryMDL.oData[i].ReviewingMarks;
                            TotalMarks = TotalMarks + Number(ReviewMan);
                            OverallSummaryMDL.oData[i].ErrorStateRevmr = "None";
                        }
                    }
                    // var RoundoffReview = Number(ReviewBus) + Number(ReviewKRA) + Number(ReviewMan);
                    CalReviewMark = (Math.round(TotalMarks * 100) / 100).toString()
                }

                ViewModel.setProperty("/CalReviewMark", CalReviewMark.toString());

                for (let i = 0; i < OverallSummaryMDL.oData.length; i++) {
                    MaxMarks = MaxMarks + Number(OverallSummaryMDL.oData[i].MaxMarks);
                }
                // Calculation For Achived Marks for Review Marks 
                AchCalReviewingMarks = (Number(CalReviewMark) / MaxMarks) * 100;
                AchReviewingMarks = (Math.round(AchCalReviewingMarks * 100) / 100);

                AppraisalDetailsMDL.setProperty("/ReviewingMarks", AchReviewingMarks.toString());

                ReviewingMarks = CalReviewMark;
                if (iLoginPernr === iCurrentApprovalPernr && iLoginPernr === ReviewingPernr) {
                    // -+10 % change in reviewing marks
                    var iDiffPercentageReporting = ((Number(AchReviewingMarks) - Number(AppraisalDetailsMDL.oData.ReportingMarks)) / Number(AppraisalDetailsMDL.oData.ReportingMarks)) * 100;
                    // var iDiffPercentageReporting = ((Number(CalReviewMark) - Number(ReportingMarks)) / Number(ReportingMarks)) * 100;
                    // var perReportingdecre = ((Number(ReportingMarks) - Number(CalReviewMark)) / Number(ReportingMarks)) * 100;
                    if (!(iDiffPercentageReporting > -10 && iDiffPercentageReporting < 10)) {
                        sap.m.MessageBox.information("Please attach a file to justify variation above +/-10% in the total marks!");
                    }
                }
            },

            // Comment of Self Appraisee Success
            _fGetCommentInfoSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("CommentAuthMDL").setData(oData.results);
                that.getView().getModel("ViewModel").setProperty("/CommentAuthRowcount", oData.results.length);
            },

            // Calculation for Mark 
            fCalculationofMarks: function () {
                var MaxMarksofKRA = that.getView().getModel("ViewModel").getProperty("/ZoHoMaxMarks");
                var AchievedMarksofKRA = that.getView().getModel("ViewModel").getProperty("/ZoHoAchievedMarks");
                var MaxmarksofMan = that.getView().getModel("ViewModel").getProperty("/ManagerialMaxMarks");
                var AchievedmarksofMan = that.getView().getModel("ViewModel").getProperty("/ManagerialAchievedMarks");
                for (var i = 0; i < BusinessDimensionforZoHoMDL.oData.length; i++) {
                    var MaxMarksofBusDim = BusinessDimensionforZoHoMDL.oData[i].MaxMarks;
                    var AchievedmarksofBus = BusinessDimensionforZoHoMDL.oData[i].MarksAlloted;
                }
                for (var i = 0; i < OverallSummaryMDL.oData.length; i++) {
                    // if (OverallSummaryMDL.oData[i].ParameterCode == 'BUS') {
                    //     var AuthBusDimMark = OverallSummaryMDL.oData[i].MaxMarks;
                    //     var ReportingMarkofBus = (Number(AchievedmarksofBus) * Number(AuthBusDimMark)) / Number(MaxMarksofBusDim);
                    // if (OverallSummaryMDL.oData[i].ReportingMarks == 0) {
                    //     OverallSummaryMDL.oData[i].ReportingMarks = '0';
                    // }
                    // else {
                    // OverallSummaryMDL.oData[i].ReportingMarks = (Math.round(ReportingMarkofBus * 100) / 100).toString();
                    // }
                    // }
                    // if (OverallSummaryMDL.oData[i].ParameterCode == 'KRA') {
                    //     var AuthKRAMarks = OverallSummaryMDL.oData[i].MaxMarks;
                    //     var ReportingMarkofKRA = (Number(AchievedMarksofKRA) * Number(AuthKRAMarks)) / Number(MaxMarksofKRA);
                    //     if (isNaN(ReportingMarkofKRA)) {
                    //         ReportingMarkofKRA = Number(OverallSummaryMDL.oData[i].ReportingMarks);
                    //     }
                    // if (OverallSummaryMDL.oData[i].ReportingMarks == 0) {
                    //     OverallSummaryMDL.oData[i].ReportingMarks = '0';
                    // }
                    // else {
                    // OverallSummaryMDL.oData[i].ReportingMarks = (Math.round(ReportingMarkofKRA * 100) / 100).toString();
                    // }
                    // }

                    if (OverallSummaryMDL.oData[i].ParameterCode == 'MAN') {
                        var AuthMANMarks = OverallSummaryMDL.oData[i].MaxMarks;
                        var ReportingMarkofMan = (Number(AchievedmarksofMan) * Number(AuthMANMarks)) / Number(MaxmarksofMan);
                        if (OverallSummaryMDL.oData[i].ReportingMarks = 0) {
                            OverallSummaryMDL.oData[i].ReportingMarks = '0';
                        }
                        else {
                            OverallSummaryMDL.oData[i].ReportingMarks = (Math.round(ReportingMarkofMan * 100) / 100).toString();
                        }
                    }
                    OverallSummaryMDL.refresh();
                }
            },

            // Attachment Upload for Authority
            onAttachmentPress: function (oEvent) {
                ViewModel.setProperty("/BusyDelayAttachment", true);

                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var oUploadCollection = oEvent.getSource();

                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                var obj = {
                    "FileContent": fileContent,
                    "FileID": Math.floor(Math.random() * 143143),
                };

                ViewModel.oData.Attachments.push(obj);
            },

            onBeforeUploadStarts1: function (oEvent) {
                // Header Slug
                var oCustomerHeaderSlug = new sap.m.UploadCollectionParameter({
                    name: "slug",
                    value: oEvent.getParameter("fileName")
                });

                oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);

                var i = that.getView().getModel();
                var c = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: i.getSecurityToken()
                });
                that.token = c.getProperty("value");

                if (iLoginPernr == ReportingPernr && iCurrentApprovalLevel == 1) {
                    sAttachSection = "02";
                }
                if (iLoginPernr == ReviewingPernr && iCurrentApprovalLevel == 2) {
                    sAttachSection = "03";
                }
                if (iLoginPernr == AcceptingPernr && iCurrentApprovalLevel == 3) {
                    sAttachSection = "04";
                }

                sStartDate = FYStartDate.slice(0, 10).replaceAll('-', '');
                sEndDate = FYEndDate.slice(0, 10).replaceAll('-', '');
                that.slug = iPernr + "|" + decodeURIComponent(sReqId) + "|" + sAttachSection + "|" + ViewModel.oData.Attachments[0].FileContent.name + "|" + sStartDate + "|" + sEndDate;

                var e = {
                    "x-csrf-token": that.token,
                    slug: that.slug
                };

                jQuery.ajax({
                    type: "POST",
                    url: i.sServiceUrl + "/AttachmentSet",
                    headers: e,
                    cache: false,
                    contentType: false,
                    processData: false,
                    data: ViewModel.oData.Attachments[0].FileContent,
                    async: true,
                    success: function (e) {
                        // Authority Attachment get call
                        ViewModel.oData.Attachments = [];
                        that.fnGetAttachments();
                    },
                    error: function (e) {
                        ViewModel.setProperty("/BusyDelayAttachment", true);
                    }
                })
            },

            // Authority Attachment Success Call
            fnGetAttachments: function () {
                var oBackEndModel = that.getOwnerComponent().getModel();
                ViewModel.setProperty("/BusyDelayAttachment", true);
                var aFilters = [];
                var startDate = new Date(FYStartDate);
                var endDate = new Date(FYEndDate);
                var Request = decodeURIComponent(sReqId);
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, iPernr));
                aFilters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, Request));
                aFilters.push(new sap.ui.model.Filter("FiscalYearBegda", sap.ui.model.FilterOperator.EQ, new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 30)));
                aFilters.push(new sap.ui.model.Filter("FiscalYearEndda", sap.ui.model.FilterOperator.EQ, new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 12, 30)));

                // Attachment Call Get

                oBackEndModel.read("/AttachmentSet()", {
                    filters: aFilters,
                    success: function (oData, response) {
                        var aAttachment = [], aFinalAttachment = [];
                        aAttachment = oData.results;
                        if (iLoginPernr == ReportingPernr) {
                            aFinalAttachment = aAttachment.filter(oAttachItem => oAttachItem.AttachSection === '02');
                            AuthorityAttachmentMDL.setData(aFinalAttachment);
                        }
                        if (iLoginPernr == ReviewingPernr) {
                            aFinalAttachment = aAttachment.filter(oAttachItem => oAttachItem.AttachSection === '02' || oAttachItem.AttachSection === '03');
                            AuthorityAttachmentMDL.setData(aFinalAttachment);
                        }
                        if (iLoginPernr == AcceptingPernr) {
                            aFinalAttachment = aAttachment.filter(oAttachItem => oAttachItem.AttachSection === '02' || oAttachItem.AttachSection === '03' || oAttachItem.AttachSection === '04');
                            AuthorityAttachmentMDL.setData(aFinalAttachment);
                        }

                        AuthorityAttachmentMDL.setData(aFinalAttachment);
                        that.fnSetAttachmentDeletion();

                    },
                    error: function (error, response) {
                        sap.m.MessageBox.error(error);
                        ViewModel.setProperty("/BusyDelayAttachment", false);
                    }
                })

            },

            fnSetAttachmentDeletion: function () {
                that.byId("idUploadCollection2").getItems().map(oAttachItemRatingbyId => {
                    let oBindinContext = oAttachItemRatingbyId.getBindingContext("AuthorityAttachmentMDL").getPath().split('/')[1],
                        sAttachItemRatingbyIdAttachSeciton = AuthorityAttachmentMDL.oData[oBindinContext].AttachSectionText;
                    if (!(sAttachItemRatingbyIdAttachSeciton === sActiveScreenType) ||
                        sActiveScreenType === '' ||
                        sActiveScreenType === undefined) {
                        oAttachItemRatingbyId.setProperty("enableDelete", false);
                        oAttachItemRatingbyId.setProperty("visibleDelete", false);
                    } else {
                        oAttachItemRatingbyId.setProperty("enableDelete", true);
                        oAttachItemRatingbyId.setProperty("visibleDelete", true);
                    }
                });
            },

            // Authority Attachmnet Open
            onAttachItemOpen1: function (oEvent) {
                var sMediaSrc = oEvent.getSource().getBindingContext("AuthorityAttachmentMDL").getObject().__metadata.media_src;
                var sAttachmentURI = sMediaSrc.substring(sMediaSrc.indexOf("/sap/"), sMediaSrc.length);
                window.open(sAttachmentURI);
            },

            onDeleteFileItem: function (oEvent) {
                var oBackEndModel = that.getOwnerComponent().getModel();
                // var Request = decodeURIComponent(sReqId);
                var sAttachmentId = oEvent.getSource().getBindingContext("AuthorityAttachmentMDL").getObject().AttachmentId;
                oBackEndModel.remove("/AttachmentSet(Pernr=" + iPernr + ",RequestId='" + sReqId + "',AttachmentId='" + encodeURIComponent(sAttachmentId) + "')/$value", {
                    success: function (oData, response) {
                        that.fnGetAttachments();
                    },
                    error: function (error, response) {
                        sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                    }
                });
            },

            //    New changes (Reason: Unexpected token 'G', "Gateway Timeout" is not valid JSON )

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                try {

                    var responseData = JSON.parse(oData.responseText);
                    if (responseData.error) {
                        sMsg = responseData.error.message.value;
                    } else {
                        sMsg = oData.responseText;
                    }
                } catch (e) {
                    sMsg = oData.responseText || "An unexpected error occurred. Please try again later.";

                }
                sap.m.MessageBox.error(sMsg);

            },

            // Save Call
            onPressSave: function () {
                if (!this.fnValidateCheckbox()) {
                    return;
                }



                var validationResult = this._validateNonBudgetarySection();
                if (!validationResult.valid) {
                    changeFlag = true;
                    SaveFlag = false;
                    sap.m.MessageBox.error(validationResult.message);
                    return;
                }


                SaveFlag = true;
                for (var i = 0; i < TrainingMDL1.oData.length; i++) {
                    if (TrainingMDL1.oData[i].SubCategory == "") {
                        var sMessage = "Dear user, you recently refreshed the training category. Kindly select a valid training subcategory before saving the appraisal.";
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                        return;
                    }
                }

                if (that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == "ObjectPageSection2") {
                    if (that.fnValidateCheckbox() == false) {
                        sap.ui.core.BusyIndicator.hide();
                        return;
                    }
                }
                if (that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == "ObjectPageSection21") {
                    if (that.fnValidateCheckbox() == false) {
                        sap.ui.core.BusyIndicator.hide();
                        return;
                    }
                }

                if (that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == "ObjectPageSection6") {
                    if (that.fnValidate() === false) {
                        sap.ui.core.BusyIndicator.hide();
                        return;
                    }
                }

                var oPayload = {};

                // Header 
                oPayload = AppraisalDetailsMDL.oData;

                // Request Training need 
                oPayload.TrainingNeed = TrainingMDL.oData;

                // Approver Training Need
                oPayload.TrainingNeedApr = TrainingMDL1.oData;

                oPayload.ScreenType = "SAVE";

                // Non Budgetary KRA Dimensions Payload

                for (var i = 0; i < KRAforZoHoMDL.oData.length; i++) {
                    KRAforZoHoMDL.oData[i].RequestId = decodeURIComponent(sReqId);
                    if (KRAforZoHoMDL.oData[i].TargetDescriptionAlloted == "") {
                        sap.m.MessageBox.information("Kindly Check all the KRA marks before Proceeding");

                        return;

                    }
                }
                oPayload.NonBudgetaryKRAs = KRAforZoHoMDL.oData;

                // ManagerialDimensions Payload

                for (var i = 0; i < ManagerialDimensionMDL.oData.length; i++) {
                    ManagerialDimensionMDL.oData[i].RequestId = decodeURIComponent(sReqId);
                    if (ManagerialDimensionMDL.oData[i].MarksAlloted == "0") {
                        sap.m.MessageBox.information("Kindly Check all the Managerial Dimensions marks before Proceeding");

                        return;
                    }
                }
                oPayload.ManagerialDimensions = ManagerialDimensionMDL.oData;

                // SelfAppraisalComments Payload
                oPayload.SelfAppraisalComments = SelfAppraisalComMDL.oData;

                // Authority Comments Payload
                oPayload.Comments = CommentAuthMDL.oData;

                // Authority Summary Payload
                for (var i = 0; i < OverallSummaryMDL.oData.length; i++) {
                    delete OverallSummaryMDL.oData[i].ErrorStateRevmr;
                    delete OverallSummaryMDL.oData[i].ErrorStateAccmr;
                }
                oPayload.Summary = OverallSummaryMDL.oData;

                var oBackEndModel = that.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create("/AppraisalDetailsSet()", oPayload, {
                    success: (this._fupdateSaveApprSuccess),
                    error: (this._fBackEndInvocationError)
                });

                //                 // changeFlag = false;
                //                 // SaveFlag = true;

            },



            // onPressSave: function () {
            //     let selectedSectionId = this.byId("ObjectPageLayout").getAssociation("selectedSection");
            //     let selectedSectionKey = selectedSectionId.split('-').pop();

            //     // Validation for SubCategory
            //     let trainingData = TrainingMDL1.getProperty("/");
            //     let isValid = true;
            //     for (var i = 0; i < trainingData.length; i++) {
            //         if (trainingData[i].SubCategory === "") {

            //             var sMessage = "Dear user, you recently refreshed the training category. Kindly select a valid training subcategory before submitting the appraisal.";
            //             var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
            //             sap.m.MessageBox.error(sMessage, {
            //                 styleClass: bCompact ? "sapUiSizeCompact" : "",
            //             });
            //             sap.ui.core.BusyIndicator.hide();
            //             isValid = false;
            //             break;
            //         }
            //     }

            //     if (!isValid) {
            //         return;
            //     }

            //     if (selectedSectionKey === "ObjectPageSection2") {
            //         if (!that.fnValidateCheckbox()) {
            //             sap.ui.core.BusyIndicator.hide();
            //             return;
            //         }
            //     }

            //     if (selectedSectionKey === "ObjectPageSection6") {
            //         if (!that.fnValidate()) {
            //             sap.ui.core.BusyIndicator.hide();
            //             return;
            //         }
            //     }

            //     that.fnEnableEditing();
            // },

            // fnEnableEditing: function () {
            //     let controlIds = ["ObjectPageSection1"];

            //     controlIds.forEach(function (id) {
            //         let control = that.byId(id);
            //         if (control) {
            //             if (control.setEditable) {
            //                 control.setEditable(true);
            //             } else if (control.setEnabled) {
            //                 control.setEnabled(true);
            //             }
            //         }
            //     });

            //     var oPayload = {};

            //     // // Gather data from TrainingMDL model (Adi)
            //     // var trainingData = this.getView().getModel("TrainingMDL").getProperty("/");
            //     // for (var i = 0; i < trainingData.length; i++) {
            //     //     trainingData[i].Pernr = parseInt(iPernr);
            //     // }
            //     // oPayload.TrainingNeed = trainingData;

            //     // // Gather data from TrainingMDL1 model (Adi)
            //     // var trainingDataApr1 = this.getView().getModel("TrainingMDL1").getProperty("/");
            //     // for (var i = 0; i < trainingDataApr.length; i++) {
            //     //     trainingDataApr[i].Pernr = parseInt(iPernr);
            //     // }
            //     // oPayload.TrainingNeedApr = trainingDataApr1;

            //     // // Add action parameter (Adi)
            //     // oPayload.Action = "Urvin";

            //     // Header 
            //     oPayload = AppraisalDetailsMDL.oData;
            //     // for (var i = 0; i < TrainingMDL.oData.length; i++) {
            //     //     TrainingMDL.oData[i].Pernr = parseInt(iPernr);
            //     // }
            //     oPayload.TrainingNeed = TrainingMDL.oData;

            //     //new apv changes
            //     // for (var i = 0; i < TrainingMDL1.oData.length; i++) {
            //     //     TrainingMDL1.oData[i].Pernr = parseInt(iPernr);
            //     // }
            //     oPayload.TrainingNeedApr = TrainingMDL1.oData;
            //     oPayload.ScreenType = "SAVE";

            //     // Non Budgetary KRA Dimensions Payload
            //     for (var i = 0; i < KRAforZoHoMDL.oData.length; i++) {
            //         KRAforZoHoMDL.oData[i].RequestId = decodeURIComponent(sReqId);
            //         if (KRAforZoHoMDL.oData[i].TargetDescriptionAlloted == "") {
            //             sap.m.MessageBox.information("Kindly Check all the KRA marks before Proceeding");
            //             return;
            //         }
            //     }
            //     oPayload.NonBudgetaryKRAs = KRAforZoHoMDL.oData;

            //     // ManagerialDimensions Payload
            //     for (var i = 0; i < ManagerialDimensionMDL.oData.length; i++) {
            //         ManagerialDimensionMDL.oData[i].RequestId = decodeURIComponent(sReqId);
            //         if (ManagerialDimensionMDL.oData[i].MarksAlloted == "0") {
            //             sap.m.MessageBox.information("Kindly Check all the Managerial Dimensions marks before Proceeding");
            //             return;
            //         }
            //     }
            //     oPayload.ManagerialDimensions = ManagerialDimensionMDL.oData;


            //     // SelfAppraisalComments Payload
            //     oPayload.SelfAppraisalComments = SelfAppraisalComMDL.oData;

            //     // Authority Comments Payload
            //     oPayload.Comments = CommentAuthMDL.oData;

            //     // Authority Summary Payload
            //     for (var i = 0; i < OverallSummaryMDL.oData.length; i++) {
            //         delete OverallSummaryMDL.oData[i].ErrorStateRevmr;
            //         delete OverallSummaryMDL.oData[i].ErrorStateAccmr;
            //     }
            //     oPayload.Summary = OverallSummaryMDL.oData;

            //     var oBackEndModel = that.getOwnerComponent().getModel();
            //     oBackEndModel.setUseBatch(false);
            //     sap.ui.core.BusyIndicator.show(0);

            //     oBackEndModel.create("/AppraisalDetailsSet()", oPayload, {
            //         success: (this._fupdateSaveApprSuccess),
            //         error: (this._fBackEndInvocationError)
            //     });

            // },

            //  Save Call Sucess
            _fupdateSaveApprSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                // ViewModel.setProperty("/busyPage", false);

                if (response.statusCode == "201") {
                    sap.m.MessageBox.success("Performance Appraisal form has been Saved", {
                        title: "Success",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function () {
                            // if (oAction === "OK") {
                            //   that.getOwnerComponent().getRouter().navTo("RouteView1");
                            // }
                        }
                    });
                } else {
                    var sMsg = "Error occured at backend: unable to update";
                    sap.m.MessageBox.error(sMsg, {
                        title: "Error"
                    });
                }
            },

            // Submit Call
            onPressSubmit: function () {
                sap.ui.core.BusyIndicator.show(0);

                if (that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == "ObjectPageSection6") {
                    if (that.fnValidate() === false) {
                        sap.ui.core.BusyIndicator.hide();
                        return;
                    }
                }

                var oPayload = {};

                // Header 
                oPayload = AppraisalDetailsMDL.oData;

                // Training
                // for (var i = 0; i < TrainingMDL.oData.length; i++) {
                //     TrainingMDL.oData[i].Pernr = parseInt(iPernr);
                // }
                oPayload.TrainingNeed = TrainingMDL.oData;

                //new apv changes
                // for (var i = 0; i < TrainingMDL1.oData.length; i++) {
                // TrainingMDL1.oData[i].Pernr = parseInt(iPernr);
                // }
                oPayload.TrainingNeedApr = TrainingMDL1.oData;

                oPayload.ScreenType = "SUBMIT";

                if (iLoginPernr == AcceptingPernr && iCurrentApprovalLevel == 3) {
                    oPayload.Reqst = (10).toString();
                }
                else {
                    oPayload.Reqst = (Number(AppraisalDetailsMDL.oData.Reqst) + 1).toString();
                }

                // BusinessDimensions Payload
                oPayload.BusinessDimensions = BusinessDimensionforZoHoMDL.oData;

                // ManagerialDimensions Payload
                for (var i = 0; i < ManagerialDimensionMDL.oData.length; i++) {
                    ManagerialDimensionMDL.oData[i].RequestId = decodeURIComponent(sReqId);
                }
                oPayload.ManagerialDimensions = ManagerialDimensionMDL.oData;

                // Non Budgetary KRA Dimensions Payload
                for (var i = 0; i < KRAforZoHoMDL.oData.length; i++) {
                    KRAforZoHoMDL.oData[i].RequestId = decodeURIComponent(sReqId);
                }
                oPayload.NonBudgetaryKRAs = KRAforZoHoMDL.oData;

                // SelfAppraisalComments Payload
                oPayload.SelfAppraisalComments = SelfAppraisalComMDL.oData;

                // Authority Comments Payload
                oPayload.Comments = CommentAuthMDL.oData;

                // Authority Summary Payload
                for (var i = 0; i < OverallSummaryMDL.oData.length; i++) {
                    delete OverallSummaryMDL.oData[i].ErrorStateRevmr;
                    delete OverallSummaryMDL.oData[i].ErrorStateAccmr;
                }
                oPayload.Summary = OverallSummaryMDL.oData;

                // // Attachment Validation  
                // that.fnValidate();

                var oBackEndModel = that.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);
                // sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create("/AppraisalDetailsSet()", oPayload, {
                    success: (this._fupdateSubmitApprSuccess),
                    error: (this._fBackEndInvocationError)
                });
            },

            // Submit Call Success
            _fupdateSubmitApprSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                // ViewModel.setProperty("/busyPage", false);
                if (response.statusCode == "201") {
                    sap.m.MessageBox.success("Performance Appraisal form has been Submitted", {
                        title: "Success",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getOwnerComponent().getRouter().navTo("APARList");

                            }
                        }
                    });
                } else {
                    var sMsg = "Error occured at backend: unable to update";
                    sap.m.MessageBox.error(sMsg, {
                        title: "Error"
                    });
                }
            },


            // Calculation of Accepting  // not in use
            onChangeAccepting: function () {
                CalAcceptMark = 0;
                for (var i = 0; i < OverallSummaryMDL.oData.length; i++) {
                    if (OverallSummaryMDL.oData[i].ParameterCode == "BUS") {
                        if (Number(OverallSummaryMDL.oData[i].MaxMarks) < Number(OverallSummaryMDL.oData[i].AcceptingMarks)) {
                            OverallSummaryMDL.oData[i].ErrorStateAccmr = "Error";
                            sap.m.MessageBox.error("Enter marks less than or equal to Maximum Marks");
                            return;
                        }
                        else {
                            var AcceptBus = OverallSummaryMDL.oData[i].AcceptingMarks;
                            OverallSummaryMDL.oData[i].ErrorStateAccmr = "None";
                        }
                    }
                    if (OverallSummaryMDL.oData[i].ParameterCode == "KRA") {
                        if (Number(OverallSummaryMDL.oData[i].MaxMarks) < Number(OverallSummaryMDL.oData[i].AcceptingMarks)) {
                            OverallSummaryMDL.oData[i].ErrorStateAccmr = "Error";
                            sap.m.MessageBox.error("Enter marks less than or equal to Maximum Marks");
                            return;
                        }
                        else {
                            var AcceptKRA = OverallSummaryMDL.oData[i].AcceptingMarks;
                            OverallSummaryMDL.oData[i].ErrorStateAccmr = "None";
                        }
                    }
                    if (OverallSummaryMDL.oData[i].ParameterCode == "MAN") {
                        if (Number(OverallSummaryMDL.oData[i].MaxMarks) < Number(OverallSummaryMDL.oData[i].AcceptingMarks)) {
                            OverallSummaryMDL.oData[i].ErrorStateAccmr = "Error";
                            sap.m.MessageBox.error("Enter marks less than or equal to Maximum Marks");
                            return;
                        }
                        else {
                            var AcceptMan = OverallSummaryMDL.oData[i].AcceptingMarks;
                            OverallSummaryMDL.oData[i].ErrorStateAccmr = "None";
                        }
                    }

                    var RoundoffAccept = Number(AcceptBus) + Number(AcceptKRA) + Number(AcceptMan);
                    CalAcceptMark = (Math.round(RoundoffAccept * 100) / 100).toString()
                }
                AppraisalDetailsMDL.setProperty("/AcceptingMarks", CalAcceptMark.toString());
            },

            onChangeAcceptingMarks: function (oEvent) {
                CalAcceptMark = 0;
                CalAcceptMark = (Math.round(Number(oEvent.getSource().getValue()) * 100) / 100).toString();
                var iDiffPercentageAccepting = ((Number(oEvent.getSource().getValue()) - Number(AppraisalDetailsMDL.oData.ReviewingMarks)) / Number(AppraisalDetailsMDL.oData.ReviewingMarks)) * 100;
                // var iDiffPercentageAccepting = ((Number(oEvent.getSource().getValue()) - Number(ReviewingMarks)) / Number(ReviewingMarks)) * 100;
                // var perAcceptingdecre = ((Number(ReportingMarks) - Number(CalAcceptMark)) / Number(ReportingMarks)) * 100;
                if (!(iDiffPercentageAccepting > -10 && iDiffPercentageAccepting < 10)) {
                    sap.m.MessageBox.information("Please attach a file to justify variation above +/-10% in the total marks!");
                }
            },

            //validate create Request form
            fnValidate: function () {
                if (iLoginPernr === iCurrentApprovalPernr && iLoginPernr === ReviewingPernr) {
                    var iDiffPercentageReporting = ((Number(AppraisalDetailsMDL.oData.ReviewingMarks) - Number(AppraisalDetailsMDL.oData.ReportingMarks)) / Number(AppraisalDetailsMDL.oData.ReportingMarks)) * 100;
                    // var perReportingdecre = ((Number(ReportingMarks) - Number(CalReviewMark)) / Number(ReportingMarks)) * 100;
                    if (!(iDiffPercentageReporting > -10 && iDiffPercentageReporting < 10)) {
                        let aReviewingAuthorityAttachments = AuthorityAttachmentMDL.oData.filter(oAttachItem => oAttachItem.AttachSection == '03');
                        if (aReviewingAuthorityAttachments.length === 0) {
                            sap.m.MessageBox.error("Please attach a file to justify variation above +/-10% in the total marks!");
                            return false;
                        }
                    }
                } else if (iLoginPernr === iCurrentApprovalPernr && iLoginPernr === AcceptingPernr) {
                    var iDiffPercentageAccepting = ((Number(AppraisalDetailsMDL.oData.AcceptingMarks) - Number(AppraisalDetailsMDL.oData.ReviewingMarks)) / Number(AppraisalDetailsMDL.oData.ReviewingMarks)) * 100;
                    // var perAcceptingdecre = ((Number(ReportingMarks) - Number(CalAcceptMark)) / Number(ReportingMarks)) * 100;
                    if (!(iDiffPercentageAccepting > -10 && iDiffPercentageAccepting < 10)) {
                        let aReviewingAuthorityAttachments = AuthorityAttachmentMDL.oData.filter(oAttachItem => oAttachItem.AttachSection == '04');
                        if (aReviewingAuthorityAttachments.length === 0) {
                            sap.m.MessageBox.error("Please attach a file to justify variation above +/-10% in the total marks!");
                            return false;
                        }
                    }
                } else {
                    return true;
                }

            },

            // fnValidateCheckbox: function () {
            //     var bCheckBox = that.getView().byId("idDeclCheckBox").getSelected();
            //     var aCheckBox = that.getView().byId("idDeclCheckBox1").getSelected();
            //     if (that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == 'ObjectPageSection2' && bCheckBox == false) {
            //         sap.m.MessageBox.error("Kindly select the declaration before saving!");
            //         return false;
            //     }
            //     if (that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-')[that.byId("ObjectPageLayout").getAssociation("selectedSection").split('-').length - 1] == 'ObjectPageSection21' && aCheckBox == false) {
            //         sap.m.MessageBox.error("Kindly select the declaration before saving!");
            //         return false;
            //     }
            //     else {
            //         return true;
            //     }
            
            // Added on 14.10.2025 (Adi)
            fnValidateCheckbox: function () {
                const sSelected = that.byId("ObjectPageLayout")?.getAssociation("selectedSection") || "";
                const sSectionId = sSelected.split("-").pop();
                const mSectionToCB = {
                    "ObjectPageSection2": "idDeclCheckBox",
                    "ObjectPageSection21": "idDeclCheckBox1"
                };
                const sCbId = mSectionToCB[sSectionId];
                if (!sCbId) { return true; }

                const oCB = that.byId(sCbId);
                const oSection = that.byId(sSectionId);
                const sDeclFullId = that.createId(sCbId);
                const isEditableControl = o =>
                    o?.getId && o.getId() !== sDeclFullId && (
                        o.isA("sap.m.Input") ||
                        o.isA("sap.m.TextArea") ||
                        o.isA("sap.m.DatePicker") ||
                        o.isA("sap.m.TimePicker") ||
                        o.isA("sap.m.StepInput") ||
                        o.isA("sap.m.Select") ||
                        o.isA("sap.m.ComboBox") ||
                        o.isA("sap.m.MultiComboBox") ||
                        o.isA("sap.m.MultiInput") ||
                        o.isA("sap.m.CheckBox") ||
                        o.isA("sap.m.Switch") ||
                        o.isA("sap.m.RadioButton")
                    );

                const normVal = c => {
                    try {
                        if (c.getValue) { return c.getValue(); }
                        if (c.getSelectedKey) { return c.getSelectedKey(); }
                        if (c.getSelectedKeys) { return c.getSelectedKeys().slice().sort(); }
                        if (c.getTokens) { return c.getTokens().map(t => t.getText()).sort(); }
                        if (c.getSelected) { return !!c.getSelected(); }
                        if (c.getState) { return !!c.getState(); }
                        if (c.getDateValue) { return c.getDateValue() ? c.getDateValue().getTime() : null; }
                    } catch (e) { /* ignore */ }
                    return undefined;
                };

                if (oSection && !oSection.data("declHandlersInit")) {
                    const aCtrls = oSection.findAggregatedObjects(true, isEditableControl) || [];
                    const uncheck = () => {
                        const cb = that.byId(sCbId);
                        if (cb?.getSelected?.()) { cb.setSelected(false); }
                    };

                    aCtrls.forEach(ctrl => {
                        ctrl.attachChange && ctrl.attachChange(uncheck);
                        ctrl.attachEvent && ctrl.attachEvent("change", uncheck);
                        (ctrl.isA("sap.m.Input") || ctrl.isA("sap.m.TextArea")) &&
                            ctrl.attachLiveChange && ctrl.attachLiveChange(uncheck);
                        ctrl.attachSelectionChange && ctrl.attachSelectionChange(uncheck);
                        ctrl.attachValueChange && ctrl.attachValueChange(uncheck);
                        ctrl.attachTokenUpdate && ctrl.attachTokenUpdate(uncheck);
                        const cur = normVal(ctrl);
                        const ser = (typeof cur === "string") ? cur : JSON.stringify(cur);
                        ctrl.data("baseline", ser);
                    });

                    oSection.data("declHandlersInit", true);
                }
                let bChanged = false;
                if (oSection) {
                    const aCtrlsNow = oSection.findAggregatedObjects(true, isEditableControl) || [];
                    aCtrlsNow.forEach(ctrl => {
                        const cur = normVal(ctrl);
                        const ser = (typeof cur === "string") ? cur : JSON.stringify(cur);
                        const base = ctrl.data("baseline");
                        if (base !== undefined && base !== ser) { bChanged = true; }

                        ctrl.data("baseline", ser);
                    });
                }

                if (bChanged) {
                    oCB?.getSelected?.() && oCB.setSelected(false);
                    sap.m.MessageBox.information("You edited this section. Kindly select the declaration again before saving.");
                    return false;
                }
                if (!oCB?.getSelected?.()) {
                    sap.m.MessageBox.error("Kindly select the declaration before saving!");
                    return false;
                }

                return true;

            },


            // Download the Form
            // onPressdownload: function () {
            //     var sServiceURL = this.getView().getModel().sServiceUrl;
            //     var url = sServiceURL + "/AttachmentSet(Pernr=" + iPernr + ",RequestId='" + sReqId + "',AttachmentId='FORM-AUT')/$value";
            //     window.open(url, '_parent');
            //     window.open("/sap/opu/odata/sap/ZAP_GW_APPRAISAL_SRV/AttachmentSet(Pernr=" + iPernr + ",RequestId='" + sReqId + "',AttachmentId='FORM-AUT')/$value");

            // Added on (16.07.2025: Adi)-URL Authorization 

            onPressdownload: function () {
                var oView = that.getView();
                var sServiceURL = oView.getModel().sServiceUrl;
                var url = sServiceURL + "/AttachmentSet(Pernr=" + iPernr + ",RequestId='" + sReqId
                    + "',AttachmentId='FORM-AUT')/$value";

                var oPDFViewer = new sap.m.PDFViewer({
                    source: url,
                    title: "Download/Preview Appraisal Form",
                    showDownloadButton: false
                });
                oView.addDependent(oPDFViewer);
                oPDFViewer.open();
            },


            // Training Suggestion
            onChangeSuggestion: function (oEvent) {

                var oBackEndModel = that.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                let sRowID = oEvent.getSource().oParent.sId.split('-')[oEvent.getSource().oParent.sId.split('-').length - 1];
                iTableRowIndex = Number(sRowID.slice(3));

                var afilters = [];
                afilters.push(new sap.ui.model.Filter("KeyField", sap.ui.model.FilterOperator.EQ, "RECOMMENDATION"));
                oBackEndModel.read("/TrainingParameterSet()", {
                    filters: afilters,
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        TrainsugMDL.setData(oData.results);
                        that.getSuggest();
                    },
                    error: (that._fBackEndInvocationError)
                })
            },

            getSuggest: function (oEvent) {
                if (!that.valueHelpItem) {
                    that.valueHelpItem = new sap.m.SelectDialog({
                        title: 'Items',
                        contentHeight: '30%',
                        contentWidth: '15%',
                        search: function (oEvent) {
                            var sValue = oEvent.getParameter("value");
                            var oFilter = new Filter("ValueField", FilterOperator.Contains, sValue);
                            var oBinding = oEvent.getParameter("itemsBinding");
                            oBinding.filter([oFilter]);
                        },
                        confirm: function (oEvent) {

                            TrainingMDL.getProperty("/")[iTableRowIndex].Suggestion = oEvent.getParameters().selectedItem.getProperty("label");

                            TrainingMDL.refresh();
                            TrainingMDL.updateBindings();
                        },

                        items: {
                            path: 'TrainsugMDL>/',
                            template: new sap.m.DisplayListItem({
                                label: '{TrainsugMDL>ValueField}',
                                type: 'Active'
                            })
                        }
                    });
                    that.getView().addDependent(that.valueHelpItem);
                }
                that.valueHelpItem.open();
            },

            // f4 for training type (New)
            onChangeTrainTypes: function (oEvent) {

                var oBackEndModel = that.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                let sRowID = oEvent.getSource().oParent.sId.split('-')[oEvent.getSource().oParent.sId.split('-').length - 1];
                iTableRowIndex = Number(sRowID.slice(3));
                TrainingMDL1.getProperty("/")[iTableRowIndex].SubCategory = "";
                var afilters = [];
                afilters.push(new sap.ui.model.Filter("KeyField", sap.ui.model.FilterOperator.EQ, "APPRAISAL"));
                oBackEndModel.read("/TrainingParameterSet()", {
                    filters: afilters,
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        oTrainMDL.setData(oData.results);
                        that.getTrainDet();
                    },
                    error: (that._fBackEndInvocationError)
                });
            },

            getTrainDet: function (oEvent) {
                if (!that.valueHelpItemTrain) {
                    that.valueHelpItemTrain = new sap.m.SelectDialog({
                        title: 'Items',
                        contentHeight: '30%',
                        contentWidth: '15%',
                        search: function (oEvent) {
                            var sValue = oEvent.getParameter("value");
                            var oFilter = new Filter("ValueField", FilterOperator.Contains, sValue);
                            var oBinding = oEvent.getParameter("itemsBinding");
                            oBinding.filter([oFilter]);
                        },
                        confirm: function (oEvent) {
                            TrainingMDL1.getProperty("/")[iTableRowIndex].Category = oEvent.getParameters().selectedItem.getProperty("label");
                            TrainingMDL1.refresh();
                            TrainingMDL1.updateBindings();
                        },

                        items: {
                            path: 'oTrainMDL>/',
                            template: new sap.m.DisplayListItem({
                                label: '{oTrainMDL>ValueField}',
                                type: 'Active'
                            })
                        }
                    });

                    that.getView().addDependent(that.valueHelpItemTrain);
                }
                that.valueHelpItemTrain.open();
            },

            // Training Requirement for Subcategory F4
            onTrainChanges: function (oEvent) {
                let sRowID = oEvent.getSource().oParent.sId.split('-')[oEvent.getSource().oParent.sId.split('-').length - 1];
                iTableRowIndex = Number(sRowID.slice(3));

                var TrainingType = oEvent.getSource().oPropagatedProperties.oModels.TrainingMDL1.oData[iTableRowIndex].Category;

                var oBackEndModel = that.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);
                // sap.ui.core.BusyIndicator.show(0);
                var afilters = [];
                afilters.push(new sap.ui.model.Filter("KeyField", sap.ui.model.FilterOperator.EQ, TrainingType));
                oBackEndModel.read("/TrainingParameterSet()", {
                    filters: afilters,
                    success: function (oData, response) {
                        oTrainMDL1.setData(oData.results);
                        that.onTrainChange();
                    },
                    error: (that._fBackEndInvocationError)

                });
            },

            // Training SubCategory
            onTrainChange: function (oEvent) {
                if (!that.valueHelpItemSub) {
                    that.valueHelpItemSub = new sap.m.SelectDialog({
                        title: 'Items',
                        contentHeight: '30%',
                        contentWidth: '15%',
                        search: function (oEvent) {
                            var sValue = oEvent.getParameter("value");
                            var oFilter = new Filter("ValueField", FilterOperator.Contains, sValue);
                            var oBinding = oEvent.getParameter("itemsBinding");
                            oBinding.filter([oFilter]);
                        },
                        confirm: function (oEvent) {
                            TrainingMDL1.getProperty("/")[iTableRowIndex].SubCategory = oEvent.getParameters().selectedItem.getProperty("label");
                            TrainingMDL1.refresh();
                            TrainingMDL1.updateBindings();
                        },
                        items: {
                            path: 'oTrainMDL1>/',
                            template: new sap.m.DisplayListItem({
                                label: '{oTrainMDL1>ValueField}',
                                type: 'Active'
                            })
                        }
                    });

                    that.getView().addDependent(that.valueHelpItemSub);
                }

                that.valueHelpItemSub.open();
            },

            // Approver Recommendation Training Training Suggestion
            onChangeSuggestions1: function (oEvent) {

                var oBackEndModel = that.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                let sRowID = oEvent.getSource().oParent.sId.split('-')[oEvent.getSource().oParent.sId.split('-').length - 1];
                iTableRowIndex = Number(sRowID.slice(3));

                var afilters = [];
                afilters.push(new sap.ui.model.Filter("KeyField", sap.ui.model.FilterOperator.EQ, "RECOMMENDATION"));
                oBackEndModel.read("/TrainingParameterSet()", {
                    filters: afilters,
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        TrainsugMDL1.setData(oData.results);
                        that.getSuggest1();
                    },
                    error: (that._fBackEndInvocationError)
                })
            },

            getSuggest1: function (oEvent) {
                if (!that.valueHelpItemSug1) {
                    that.valueHelpItemSug1 = new sap.m.SelectDialog({
                        title: 'Items',
                        contentHeight: '30%',
                        contentWidth: '15%',
                        search: function (oEvent) {
                            var sValue = oEvent.getParameter("value");
                            var oFilter = new Filter("ValueField", FilterOperator.Contains, sValue);
                            var oBinding = oEvent.getParameter("itemsBinding");
                            oBinding.filter([oFilter]);
                        },
                        confirm: function (oEvent) {

                            TrainingMDL1.getProperty("/")[iTableRowIndex].Suggestion = oEvent.getParameters().selectedItem.getProperty("label");

                            TrainingMDL1.refresh();
                            TrainingMDL1.updateBindings();
                        },

                        items: {
                            path: 'TrainsugMDL1>/',
                            template: new sap.m.DisplayListItem({
                                label: '{TrainsugMDL1>ValueField}',
                                type: 'Active'
                            })
                        }
                    });

                    that.getView().addDependent(that.valueHelpItemSug1);
                }

                that.valueHelpItemSug1.open();
            },

            // onTrainingCategoryChange: function () {
            //     console.log("Training category changed.");
            //      let trainingSubCategoryInput = this.byId("trainingSubCategoryInput");
            //      trainingSubCategoryInput.setValue(""); 
            //     },



            //Add new logic to count requesters and allow additional fields up to 6 (New)
            onPressAdd: function (oEvent) {
                var that = this;
                var oView = that.getView();

                var oAllModel = oView.getModel("TrainingMDL");
                var oApproverModel = oView.getModel("TrainingMDL1");

                var allData = oAllModel.getData();
                if (!Array.isArray(allData)) {
                    allData = [];
                }

                var approverData = oApproverModel.getData();
                if (!Array.isArray(approverData)) {
                    approverData = [];
                }

                var requesterCount = allData.filter(function (item) {
                    return String(item.Pernr) === String(iPernr);
                }).length;

                var approverCount = approverData.length;

                var totalCount = requesterCount + approverCount;
                var maxAllowed = 6;

                if (totalCount >= maxAllowed) {
                    oView.byId("idAdd").setEnabled(false);
                    return;
                }
                approverData.push({
                    Category: "",
                    SubCategory: "",
                    Description: "",
                    FiscalYearEndda: FYEndDate,
                    FiscalYearBegda: FYStartDate,
                    Pernr: iPernr,
                    RequestId: "",
                    Suggestion: ""
                });

                oApproverModel.setData(approverData);
                totalCount = requesterCount + approverData.length;
                if (totalCount >= maxAllowed) {
                    oView.byId("idAdd").setEnabled(false);
                } else {
                    oView.byId("idAdd").setEnabled(true);
                }
            },

            //validation for without selecting 
            onPressDelete: function (oEvent) {
                var selectedItem = this.getView().byId("idTrainneeds").getSelectedIndices();
                var oModel = this.getView().getModel("TrainingMDL1");
                var oData = oModel.getData();
                if (selectedItem.length === 0) {
                    selectedItem = [0];
                }
                for (var i = selectedItem.length - 1; i >= 0; i--) {
                    oData.splice(selectedItem[i], 1);
                }

                this.getView().getModel("TrainingMDL1").setData(oData);

                var Model = this.getView().getModel("TrainingMDL1").getData();
                if (Model.length < 6) {
                    this.getView().byId("idAdd").setEnabled(true);
                }
            },
            onSelRow: function (oEvent) {
                if (oEvent.sId) {
                    that.getView().byId("idDelete").setEnabled(true);
                }
            },
            OnpressValid: function (oEvent) {
                changeFlag = true;
                SaveFlag = false;
            },
            onCommentChange: function (oEvent) {
                changeFlag = true;
                SaveFlag = false;
            },

            _validateNonBudgetarySection: function () {
                // Validate KRA marks
                for (var i = 0; i < KRAforZoHoMDL.oData.length; i++) {
                    if (!KRAforZoHoMDL.oData[i].TargetDescriptionAlloted) {
                        return {
                            valid: false,
                            message: "Kindly check all the KRA marks before proceeding."
                        };
                    }
                }

                // Validate Managerial marks
                for (var i = 0; i < ManagerialDimensionMDL.oData.length; i++) {
                    if (ManagerialDimensionMDL.oData[i].MarksAlloted == "0") {
                        //    if (!ManagerialDimensionMDL.oData[i].MarksAlloted) {

                        return {
                            valid: false,
                            message: "Kindly check all the Managerial Dimensions marks before proceeding."
                        };
                    }
                }

                return { valid: true };
            },

            // Live mark update added on 16.10.2025 (Adii)
            onMarksChange: function(oEvent) {
    const oTable = this.byId("idManagerialDimension");
    const aItems = oTable.getBinding("rows").getContexts();
    let total = 0;

    aItems.forEach(function(oContext) {
        const value = parseFloat(oContext.getProperty("MarksAlloted"));
        if (!isNaN(value)) {
            total += value;
        }
    });

    const oViewModel = this.getView().getModel("ViewModel");
    oViewModel.setProperty("/ManagerialAchievedMarks", total);
},
onKRAMarksChange: function(oEvent) {
    const oTable = this.byId("idKRAZoHo"); 
    const aItems = oTable.getBinding("rows").getContexts();
    let total = 0;

    aItems.forEach(function(oContext) {
        const value = parseFloat(oContext.getProperty("MarksAlloted"));
        if (!isNaN(value)) {
            total += value;
        }
    });

    const oViewModel = this.getView().getModel("ViewModel");
    oViewModel.setProperty("/ZoHoAchievedMarks", total); 
},



        });
    }
);
