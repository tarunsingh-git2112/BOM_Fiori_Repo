sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
    "sap/m/UploadCollectionParameter"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, Filter, FilterOperator, MessageBox, UploadCollectionParameter) {
        "use strict";
        var that, aFilter, oDataModel, CaseId, sCaseId, Uprn, sUprn, Pfid, DecisionFlag, AttachModel1, AttachModel2, AttachModel3, AttachModel4, EmpType, Stage1RC, BlockType, saveEvent, CaseStatus, excelContent, GraVal, GraTe, GValue, GText, SValue;
        return Controller.extend("zdmsecstageadv.controller.SSA.ssaView", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("ssaView").attachPatternMatched(this.onObjectMatched, this);
                that = this;
            },

            onObjectMatched: function (oEvent) {
                that = this;

                CaseId = oEvent.getParameter('arguments').CaseId;
                if (!CaseId) {
                    CaseId = "";
                } else {
                    var index = CaseId.indexOf("-");
                    CaseId = CaseId.slice(0, index) + "/" + CaseId.slice(index + 1)
                }

                Uprn = oEvent.getParameter('arguments').Uprn;
                if (!Uprn) {
                    Uprn = "";
                } else {
                    Uprn = Uprn.split("-")[0] + "-" + Uprn.split("-")[1] + "/" + Uprn.split("-")[2] + "/" + Uprn.split("-")[3] + "/" + Uprn.split("-")[4] + "/" + Uprn.split("-")[5] + "/" + Uprn.split("-")[6] + "/" + Uprn.split("-")[7] + "-" + Uprn.split("-")[8];
                }
                CaseStatus = oEvent.getParameter('arguments').CaseStatus;
                Pfid = Number(oEvent.getParameter('arguments').Pfid).toString();

                //Attachment model for "Upload Second Stage Advice"
                AttachModel1 = new sap.ui.model.json.JSONModel();
                AttachModel1.setData([]);
                this.getView().setModel(AttachModel1, "AttachModel1");


                //Attachment model for "Upload Officer or Award staff attachment"
                AttachModel2 = new sap.ui.model.json.JSONModel();
                AttachModel2.setData([]);
                this.getView().setModel(AttachModel2, "AttachModel2");

                //Attachment model for "Upload Punishment"
                AttachModel3 = new sap.ui.model.json.JSONModel();
                AttachModel3.setData([]);
                this.getView().setModel(AttachModel3, "AttachModel3");


                //Attachment model for "Upload DA Decision"
                AttachModel4 = new sap.ui.model.json.JSONModel();
                AttachModel4.setData([]);
                this.getView().setModel(AttachModel4, "AttachModel4");

                // this.getView().byId("UploadCollection").removeAllItems();


                var date = new Date(); //new Date('2022', '1', '27')
                // this.getView().getModel("oGlobalModel").setProperty("/minDateMonthYr", new Date('1900', '01', '01'));
                this.getView().getModel("oGlobalModel").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth(), date.getDate()));

                this.getView().getModel("oGlobalModel").setProperty("/CaseId", CaseId);
                sCaseId = encodeURIComponent(CaseId.trim());
                this.getView().getModel("oGlobalModel").setProperty("/Uprn", Uprn);
                sUprn = encodeURIComponent(Uprn.trim());
                this.getView().getModel("oGlobalModel").setProperty("/Pfid", Pfid);
                this.getView().getModel("oGlobalModel").setProperty("/CaseStatus", CaseStatus);

                this.getView().getModel("oGlobalModel").setProperty("/StopIncrement", false);
                this.getView().getModel("oGlobalModel").setProperty("/ReductionPay", false);
                this.getView().getModel("oGlobalModel").setProperty("/ReductionGrade", false);
                this.getView().getModel("oGlobalModel").setProperty("/HoldPromotion", false);
                this.getView().getModel("oGlobalModel").setProperty("/RecoveryPay", false);
                this.getView().getModel("oGlobalModel").setProperty("/ReductionPension", false);
                this.getView().getModel("oGlobalModel").setProperty("/RedPensionOneThird", false);

                this.getView().getModel("oGlobalModel").setProperty("/RedPensionTimeline", false);
                this.getView().getModel("oGlobalModel").setProperty("/ssaApprovalRcvd", false);
                this.getView().getModel("oGlobalModel").setProperty("/RetiredOfficer", false);

                that._fnStatusClosed();

                var dropdownModelDecision = new sap.ui.model.json.JSONModel();
                dropdownModelDecision.setData([]);
                that.getView().setModel(dropdownModelDecision, "dropdownModelDecision");

                var aFilter = [];
                aFilter.push(new Filter("Pernr", FilterOperator.EQ, Pfid));

                sap.ui.core.BusyIndicator.show(0);

                //Punishment list Drop down get call
                that.getView().getModel("SSA").read("/StageDecSearchSet", {

                    filters: aFilter,
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModelDecision").setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });

                // //Main get call
                // that.getView().getModel("SSA").read("/dm_stage2Set(CaseId='" + sCaseId + "',Uprn='" + sUprn + "',Pernr='" + Pfid + "')", {
                //     urlParameters: {
                //         "$expand": "AttachmentSet"
                //     },
                //     success: (that.getCaseDetailsSuccess),

                //     error: (that._fBackEndInvocationError)
                // });

                // this.fnattachEvent();
                // this.onRegexChange();
                that.oDataFetch(sCaseId, sUprn, Pfid);

            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(false);
                this.getView().byId("idExitFull").setVisible(true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(true);
                this.getView().byId("idExitFull").setVisible(false);
            },
            //Main get call function
            oDataFetch: function (sCaseId, sUprn, Pfid) {
                sap.ui.core.BusyIndicator.show(0);
                that.getView().getModel("SSA").read("/dm_stage2Set(CaseId='" + sCaseId + "',Uprn='" + sUprn + "',Pernr='" + Pfid + "')", {
                    urlParameters: {
                        "$expand": "AttachmentSet"
                    },
                    success: (that.getCaseDetailsSuccess),

                    error: (that._fBackEndInvocationError)
                });
            },

            //Main success call
            getCaseDetailsSuccess: function (oData) {

                sap.ui.core.BusyIndicator.hide();
                if (oData.CaseStatus == "Case in Second Stage") {
                    that.getView().byId("idClose").setVisible(true);
                    that.getView().getModel("oGlobalModel").setProperty("/editable", true);
                }
                else {
                    that.byId("idClose").setVisible(false);
                    that.getView().getModel("oGlobalModel").setProperty("/editable", false);
                }
            
                GraVal = oData.Persk;
                GraTe = oData.GradeText;

                // var date = new Date();
                var S1InqDate = oData.Stage1DateSOD;
                if (S1InqDate) {
                    that.getView().getModel("oGlobalModel").setProperty("/minDateMonthYr", new Date(S1InqDate.getFullYear(), S1InqDate.getMonth(), S1InqDate.getDate()));
                } else {
                    that.getView().getModel("oGlobalModel").setProperty("/minDateMonthYr", new Date('1900', '01', '01'));

                }
                oDataModel = new sap.ui.model.json.JSONModel(oData);
                that.getView().setModel(oDataModel, "oDataModel");
                oDataModel.setDefaultBindingMode("TwoWay");

                that.getView().getModel("oDataModel").setData(oData);

                that.getView().getModel("oGlobalModel").setProperty("/CurrentGrade", oData.CurrentGrade);
                that.getView().getModel("oGlobalModel").setProperty("/Name", oData.Name);
                that.getView().getModel("oGlobalModel").setProperty("/Position", oData.Position);

                EmpType = oData.EmpType;
                that.onSSAApprovalSelect();
                that.onSelectPunishment();
                that.onSelectYearsorMonths();
                that.onSelectDecision();


                if (EmpType == "AS") {
                    that.getView().getModel("oGlobalModel").setProperty("/Award", true);
                }
                else {
                    that.getView().getModel("oGlobalModel").setProperty("/Award", false);
                }

                // if (EmpType === "RO") {
                //     that.getView().getModel("oGlobalModel").setProperty("/RetiredOfficer", true);
                // }
                // else {
                //     that.getView().getModel("oGlobalModel").setProperty("/RetiredOfficer", false);
                // }

                Stage1RC = oData.Stage1RetireeConsult;

                if (Stage1RC == true) {
                    that.getView().getModel("oGlobalModel").setProperty("/RetiredOfficer", true);
                }
                else {
                    that.getView().getModel("oGlobalModel").setProperty("/RetiredOfficer", false);
                }


                //Models to classify Attachments
                var AttachModelData1 = { results: [] };
                var AttachModelData2 = { results: [] };
                var AttachModelData3 = { results: [] };
                var AttachModelData4 = { results: [] };


                // var oUploadCollect = that.getView().byId("UFinalOrder");
                //     oUploadCollect.refresh();

                for (let i = 0; i < oData.AttachmentSet.results.length; i++) {

                    if (oData.AttachmentSet.results[i].BlockType == "USecondStageAdvise") {

                        AttachModelData1.results.push(oData.AttachmentSet.results[i]);
                        that.getView().getModel("AttachModel1").setData(AttachModelData1.results);
                    } else if ((oData.AttachmentSet.results[i].BlockType == "UBoardNote") || (oData.AttachmentSet.results[i].BlockType == "UShowCauseNotice")) {
                        AttachModelData2.results.push(oData.AttachmentSet.results[i]);
                        that.getView().getModel("AttachModel2").setData(AttachModelData2.results);
                    } else if (oData.AttachmentSet.results[i].BlockType == "UFinalOrder") {
                        AttachModelData3.results.push(oData.AttachmentSet.results[i]);
                        that.getView().getModel("AttachModel3").setData(AttachModelData3.results);
                    } else if (oData.AttachmentSet.results[i].BlockType == "UDADecision") {
                        AttachModelData4.results.push(oData.AttachmentSet.results[i]);
                        that.getView().getModel("AttachModel4").setData(AttachModelData4.results);
                    }
                }
                //End

                // AttachModel1.refresh();
                // AttachModel1.updateBindings();
                // AttachModel2.refresh();
                // AttachModel2.updateBindings();
                // AttachModel3.refresh();
                // AttachModel3.updateBindings();






                // that.getView().byId("idGrade").setProperty(oData.CurrentGrade)
                that.getView().getModel("oGlobalModel").setProperty("/CurrentGrade", oData.CurrentGrade);

                // if (oData.EmpType === "AS") {
                //     that.getView().getModel("oGlobalModel").setProperty("/Award", true);
                // }

                // // if (oData.EmpType === "OF") {
                // //     that.getView().getModel("oGlobalModel").setProperty("/Award", false);
                // // }

                // if (oData.EmpType === "RO") {
                //     that.getView().getModel("oGlobalModel").setProperty("/Award", false);
                // }

                // // if (oData.EmpType === "OF") {
                // //     that.getView().getModel("oGlobalModel").setProperty("/Officer", true);
                // // }

                // // if (oData.EmpType === "AS") {
                // //     that.getView().getModel("oGlobalModel").setProperty("/Officer", false);
                // // }
                // if (oData.EmpType === "RO") {
                //     that.getView().getModel("oGlobalModel").setProperty("/RetiredOfficer", true);
                // }




            },

            //Function for not accepting future dates for non-mandatory fields
            validateFutureDate: function (oEvent) {

                var date = oEvent.getSource().mProperties.value;

                var dateParts = date.split("/");

                var TypeDate = new Date(dateParts[2], dateParts[1] - 1, dateParts[0]);

                if (TypeDate > new Date()) {

                    var Id = oEvent.getSource().sId;

                    var idParts = Id.split("-")[Id.split("-").length - 1];

                    this.getView().byId(idParts).setValue('');

                }


            },


            //Fields to be non-editable if the case status is Closed
            _fnStatusClosed: function () {

                if (CaseStatus === "Closed") {
                    this.getView().getModel("oGlobalModel").setProperty("/EditClosed", false);
                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/EditClosed", true);
                }

            },

            //Second stage advice visibility based on yes or no
            onSSAApprovalSelect: function () {

                if (this.getView().byId("idSSAApr").getValue() === "Yes") {
                    this.getView().getModel("oGlobalModel").setProperty("/ssaApproval", true);
                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/ssaApproval", false);
                }
            },

            //Approval Received from VIG Dept visibility based on yes or no
            onSelectAppVIG: function () {

                if (this.getView().byId("idAppRVIG").getValue() === "Yes") {
                    this.getView().getModel("oGlobalModel").setProperty("/ssaApprovalRcvd", true);
                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/ssaApprovalRcvd", false);
                }
            },

            //Punishment field visibility based on Year/Months
            onSelectYearsorMonths: function () {

                if (this.getView().byId("idTimeline").getValue() === "Years and/or Months") {
                    this.getView().getModel("oGlobalModel").setProperty("/RedPensionTimeline", true);
                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/RedPensionTimeline", false);
                }
            },

            //Decision selection for punishment visibility
            onSelectDecision: function () {

                if (this.getView().byId("idDADecision").getSelectedKey() === "Exonerated") {
                    this.getView().getModel("oGlobalModel").setProperty("/SDecision", false);


                } else if (this.getView().byId("idDADecision").getSelectedKey() === "Punishment to be imposed") {
                    this.getView().getModel("oGlobalModel").setProperty("/SDecision", true);

                }
            },


            // Field visibilty after selecting Punishment from the list
            onSelectPunishment: function () {

                var selectedKey = this.getView().byId("idTypePunishment").mProperties.selectedKey;

                if ((selectedKey === "18" && EmpType === "AS") || (selectedKey === "27" && EmpType === "OF")) {
                    this.getView().getModel("oGlobalModel").setProperty("/StopIncrement", true);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionGrade", false);
                    this.getView().getModel("oGlobalModel").setProperty("/HoldPromotion", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RecoveryPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPension", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RedPensionOneThird", false);
                    this.getView().byId("idPunDateLbl").setVisible(true);
                    this.getView().byId("idPunDate").setVisible(true);

                }

                else if ((selectedKey === "23" && EmpType === "AS") || (selectedKey === "26" && EmpType === "OF")) {
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPay", true);
                    this.getView().getModel("oGlobalModel").setProperty("/StopIncrement", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionGrade", false);
                    this.getView().getModel("oGlobalModel").setProperty("/HoldPromotion", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RecoveryPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPension", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RedPensionOneThird", false);
                    this.getView().byId("idPunDateLbl").setVisible(true);
                    this.getView().byId("idPunDate").setVisible(true);

                }
                else if (selectedKey === "31" && EmpType === "OF") {
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionGrade", true);
                    this.getView().getModel("oGlobalModel").setProperty("/StopIncrement", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/HoldPromotion", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RecoveryPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPension", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RedPensionOneThird", false);
                    this.getView().byId("idPunDateLbl").setVisible(false);
                    this.getView().byId("idPunDate").setVisible(false);


                    var dropdownModelGrade = new sap.ui.model.json.JSONModel();
                    dropdownModelGrade.setData([]);
                    that.getView().setModel(dropdownModelGrade, "dropdownModelGrade");

                    var aFilter = [];

                    aFilter.push(new Filter("Pernr", FilterOperator.EQ, Pfid));

                    that.getView().getModel("SSA").read("/GradeSet", {
                        filters: aFilter,
                        success: function (oData) {
                            sap.ui.core.BusyIndicator.hide();
                            that.getView().getModel("dropdownModelGrade").setData(oData.results);
                        },
                        error: (that._fBackEndInvocationError)
                    });

                }
                else if (selectedKey === "29" && EmpType === "OF") {
                    this.getView().getModel("oGlobalModel").setProperty("/HoldPromotion", true);
                    this.getView().getModel("oGlobalModel").setProperty("/StopIncrement", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionGrade", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RecoveryPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPension", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RedPensionOneThird", false);
                    this.getView().byId("idPunDateLbl").setVisible(true);
                    this.getView().byId("idPunDate").setVisible(true);

                }
                else if (selectedKey === "30" && EmpType === "OF") {
                    this.getView().getModel("oGlobalModel").setProperty("/RecoveryPay", true);
                    this.getView().getModel("oGlobalModel").setProperty("/StopIncrement", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionGrade", false);
                    this.getView().getModel("oGlobalModel").setProperty("/HoldPromotion", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPension", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RedPensionOneThird", false);
                    this.getView().byId("idPunDateLbl").setVisible(false);
                    this.getView().byId("idPunDate").setVisible(false);

                }
                else if (selectedKey === "36" && EmpType === "RO") {
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPension", true);
                    this.getView().getModel("oGlobalModel").setProperty("/StopIncrement", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionGrade", false);
                    this.getView().getModel("oGlobalModel").setProperty("/HoldPromotion", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RecoveryPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RedPensionOneThird", true);
                    // this.getView().getModel("oGlobalModel").setProperty("/RedPensionTimeline", false);
                    this.getView().byId("idPunDateLbl").setVisible(false);
                    this.getView().byId("idPunDate").setVisible(false);


                }
                else if (selectedKey === "35" && EmpType === "RO") {
                    this.getView().getModel("oGlobalModel").setProperty("/RedPensionOneThird", true);
                    this.getView().getModel("oGlobalModel").setProperty("/StopIncrement", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionGrade", false);
                    this.getView().getModel("oGlobalModel").setProperty("/HoldPromotion", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RecoveryPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPension", false);
                    this.getView().byId("idPunDateLbl").setVisible(true);
                    this.getView().byId("idPunDate").setVisible(true);


                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPension", false);
                    this.getView().getModel("oGlobalModel").setProperty("/StopIncrement", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionGrade", false);
                    this.getView().getModel("oGlobalModel").setProperty("/HoldPromotion", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RecoveryPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RedPensionOneThird", false);
                    this.getView().byId("idPunDateLbl").setVisible(false);
                    this.getView().byId("idPunDate").setVisible(false);

                }

            },

            //Grade selection for stage
            onSelectGrade: function () {
                var dropdownModelStage = new sap.ui.model.json.JSONModel();
                dropdownModelStage.setData([]);
                that.getView().setModel(dropdownModelStage, "dropdownModelStage");

                // GValue = this.getView().getModel("oDataModel").getProperty("/Persk");
                // GText = this.getView().getModel("oDataModel").getProperty("/GradeText");
                var GradeT = this.getView().byId("idGradeRed").getSelectedKey();

                if ((!GraVal && !GraTe) || GradeT) {
                    GValue = GradeT.split(" - ")[0];
                    GText = GradeT.split(" - ")[1];
                } else {
                    GValue = GraVal;
                    GText = GraTe;
                }
                // GValue = oEvent.mParameters.value.split(' - ')[0];
                // GText = oEvent.mParameters.value.split(' - ')[1];
                var aFilter = [];


                aFilter.push(new Filter("Pernr", FilterOperator.EQ, Pfid));
                aFilter.push(new Filter("GradeValue", FilterOperator.EQ, GValue));

                if (GValue) {
                    that.getView().getModel("SSA").read("/GrStageSet", {
                        filters: aFilter,
                        success: function (oData) {
                            sap.ui.core.BusyIndicator.hide();
                            that.getView().getModel("dropdownModelStage").setData(oData.results);
                        },
                        error: (that._fBackEndInvocationError)
                    });
                }

            },

            //Stage selection for payload
            onSelectStage: function (oEvent) {
                SValue = oEvent.mParameters.value;
            },



            //Main validations
            validateForm: function () {
                var mandFields;

                mandFields = ["idSSADate", "idDADate", "idDADecision", "idSSAApr", "idPIssueDate", "UFinalOrder"];
                if (this.validateArray(mandFields)) {
                    if (Stage1RC == true) {
                        if (this.ValidateROfficerFields() === false) {
                            return false;
                        }
                    }
                    else if (this.validateAward() === false) {
                        {
                            return false;
                        }
                    }
                    else if (this.validateSSAApr() === false) {
                        {
                            return false;
                        }
                    }
                    else if (this.validateSSAAprRcvd() === false) {
                        {
                            return false;
                        }
                    }
                    else if (this.validateStopinc() === false) {
                        {
                            return false;
                        }
                    }
                    else if (this.validateReductPay() === false) {
                        {
                            return false;
                        }
                    }
                    else if (this.validateReductGrade() === false) {
                        {
                            return false;
                        }
                    }
                    else if (this.validateHoldProm() === false) {
                        {
                            return false;
                        }
                    }
                    else if (this.validateRecpay() === false) {
                        {
                            return false;
                        }
                    }
                    else if (this.validateReductPen() === false) {
                        {
                            return false;
                        }
                    }
                    else if (this.validateReductPenOne3rd() === false) {
                        {
                            return false;
                        }
                    }
                    else if (this.validateRedPensionTimeline() === false) {
                        {
                            return false;
                        }
                    }

                    return true;
                }
                else {
                    return false;
                }

            },

            //Validation message for fields and attachments
            validateArray: function (array) {
                var flag = false;
                var attachErrorMsg = '';
                var returnFlag = true;
                for (var i = 0; i < array.length; i++) {
                    if (array[i] == "USecondStageAdvise" || array[i] == "UBoardNote" || array[i] == "UShowCauseNotice" || array[i] == "UFinalOrder" || array[i] == "UDADecision") {
                        var oUploadCollection = this.getView().byId(array[i]),
                            AttLength = oUploadCollection.getItems().length;
                        if (AttLength == 0) {
                            attachErrorMsg = ' and Attachments';
                            flag = true;
                        }
                    } else if (that.getView().byId(array[i]).getValue() == null || that.getView().byId(array[i]).getValue() == "") {
                        that.getView().byId(array[i]).setValueState("Error");
                        flag = true;
                    } else {
                        that.getView().byId(array[i]).setValueState("None");
                        flag = false;
                    }
                    if (flag && returnFlag)
                        returnFlag = false;
                }
                if (returnFlag)
                    return true;
                else
                    var sMessage = "Please enter all mandatory Fields" + attachErrorMsg + " to submit the request";
                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                    .length;
                sap.m.MessageBox.error(sMessage, {
                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                });
                sap.ui.core.BusyIndicator.hide();

                return false;

            },


            // //Mandatory fields for Second stage advise if yes
            validateSSAApr: function () {
                if (this.getView().getModel("oGlobalModel").getProperty("/ssaApproval") === true) {
                    var mandFields = ["idSentVDDate", "idAppRVIG", "USecondStageAdvise"];
                    if (this.validateArray(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }
            },
            //Ends

            // //Mandatory fields for Second stage advise if yes
            validateSSAAprRcvd: function () {
                if (this.getView().getModel("oGlobalModel").getProperty("/ssaApprovalRcvd") === true) {
                    var mandFields = ["idFARDate"];
                    if (this.validateArray(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }
            },
            //Ends


            // //Mandatory fields for Officers
            ValidateROfficerFields: function () {
                if (this.getView().getModel("oGlobalModel").getProperty("/RetiredOfficer") === true) {
                    var mandFields = ["idI", "idRemarks", "UBoardNote"];
                    if (this.validateArray(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }
            },
            //Ends


            //Mandatory fields for Awards
            validateAward: function () {
                if (this.getView().getModel("oGlobalModel").getProperty("/Award") === true) {
                    var mandFields = ["idNoticeDate", "idNoticeAckDate", "idRemarks1", "UShowCauseNotice"];
                    if (this.validateArray(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }
            },
            // //End

            //Mandatory fields for Stop Increment
            validateStopinc: function () {
                if (this.getView().getModel("oGlobalModel").getProperty("/StopIncrement") === true) {
                    var mandFields = ["idBasis", "idNoYears"];
                    if (this.validateArray(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }
            },

            //Mandatory fields for Reduction Pay
            validateReductPay: function () {
                if (this.getView().getModel("oGlobalModel").getProperty("/ReductionPay") === true) {
                    var mandFields = ["idBasis1", "idNoStages", "idNoYears1", "idNoMonths"];
                    if (this.validateArray(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }
            },


            //Mandatory fields for Reduction Frade
            validateReductGrade: function () {
                if (this.getView().getModel("oGlobalModel").getProperty("/ReductionGrade") === true) {
                    var mandFields = ["idGradeRed", "idSStages"];
                    if (this.validateArray(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }
            },


            //Mandatory fields for Hold promotion
            validateHoldProm: function () {
                if (this.getView().getModel("oGlobalModel").getProperty("/HoldPromotion") === true) {
                    var mandFields = ["idNoY", "idNoMon"];
                    if (this.validateArray(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }
            },


            //Mandatory fields for Recovery pay
            validateRecpay: function () {
                if (this.getView().getModel("oGlobalModel").getProperty("/RecoveryPay") === true) {
                    var mandFields = ["idFAmount"];
                    if (this.validateArray(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }
            },


            //Mandatory fields for Reduction pension
            validateReductPen: function () {
                if (this.getView().getModel("oGlobalModel").getProperty("/ReductionPension") === true) {
                    var mandFields = ["idFAmount1"];
                    if (this.validateArray(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }
            },

            //Mandatory fields for Reduction pension 1/3rd
            validateReductPenOne3rd: function () {
                if (this.getView().getModel("oGlobalModel").getProperty("/RedPensionOneThird") === true) {
                    var mandFields = ["idTimeline"];
                    if (this.validateArray(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }
            },

            //Mandatory fields for Reduction pension months and years
            validateRedPensionTimeline: function () {
                if (this.getView().getModel("oGlobalModel").getProperty("/RedPensionTimeline") === true) {
                    var mandFields = ["idNoYears4", "idNoMonths3"];
                    if (this.validateArray(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }
            },


            //Payload Attachment
            onAttachmentPress: function (oEvent) {

                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                //files with same name - not allowed
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var uploadedFileNam = fileContent.name;
                var UI_items = oEvent.getSource().getItems();
                for (var a = 0; a < UI_items.length; a++) {
                    if (uploadedFileNam == UI_items[a].getFileName()) {
                        var msg = "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                        MessageBox.success(msg, {
                            title: "Information"
                        });
                        oEvent.getSource().removeItem(a);
                        return;
                    }

                }

                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    this.handleFileSelect(oEvent);
                } else {
                }

                sap.m.MessageToast.show("File Selected");
                excelContent = [];
                that = this;

            },

            handleFileSelect: function (evt) {
                var ftype1;
                var filedata = [];
                var j = 0;
                var files = evt.getParameters().files;

                for (var i = 0; i < files.length; i++) {

                    var file = files[i];
                    var reader = new FileReader();
                    var Linum = j;
                    var fname = file.name;
                    var ftype = file.type;

                    if (ftype === "image/jpeg") {
                        ftype1 = "image/jpg";

                    } else if (ftype === "application/kswps") {
                        ftype1 = ".PDF";
                    } else {
                        ftype1 = ftype;
                    }

                    if (evt.getSource().getId().search("USecondStageAdvise") >= 0)
                        BlockType = "USecondStageAdvise";
                    else if (evt.getSource().getId().search("UBoardNote") >= 0)
                        BlockType = "UBoardNote";
                    else if (evt.getSource().getId().search("UShowCauseNotice") >= 0)
                        BlockType = "UShowCauseNotice";
                    else if (evt.getSource().getId().search("UFinalOrder") >= 0)
                        BlockType = "UFinalOrder";
                    else if (evt.getSource().getId().search("UDADecision") >= 0)
                        BlockType = "UDADecision";

                    reader.onload = function (readerEvt) {

                        var binaryString;
                        if (!readerEvt) {
                            binaryString = reader.content;
                        } else {
                            binaryString = readerEvt.target.result;
                        }
                        var base64 = btoa(binaryString);
                        var xfdata = {
                            CaseId: CaseId,
                            Uprn: Uprn,
                            Pernr: Pfid,
                            BlockType: BlockType,
                            FileName: file.name.toString(),
                            MimeType: file.type.toString(),
                            Value: base64

                        };
                        filedata.push(xfdata);
                        excelContent.push(filedata);

                        oDataModel.oData.AttachmentSet.results.push(xfdata);
                    };
                    if (FileReader.prototype.readAsBinaryString === undefined) {
                        FileReader.prototype.readAsBinaryString = function (
                            fileData) {
                            var binary = "";
                            var pt = this;
                            var reader = new FileReader();
                            reader.onload = function (readerEvt) {
                                var bytes = new Uint8Array(
                                    reader.result);
                                var length = bytes.byteLength;
                                for (var i = 0; i < length; i++) {
                                    binary += String.fromCharCode(bytes[i]);
                                }
                                pt.content = binary;
                                $(pt).trigger('onload');
                            };
                            reader.readAsArrayBuffer(fileData);
                            excelContent.push(filedata);

                        };
                    }
                    reader.readAsBinaryString(file);
                    j = j + 1;

                }
            },

            //Different functions based on upload collection.
            onAttachItemOpen1: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel1").getObject();
                // window.open(obj.Uri);
                var Media = obj.__metadata.media_src;
                var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                window.open(sMedia);



            },

            onAttachItemOpen2: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel2").getObject();
                // window.open(obj.Uri);
                var Media = obj.__metadata.media_src;
                var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                window.open(sMedia);
            },

            onAttachItemOpen3: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel2").getObject();
                // window.open(obj.Uri);
                var Media = obj.__metadata.media_src;
                var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                window.open(sMedia);
            },

            onAttachItemOpen4: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel3").getObject();
                // window.open(obj.Uri);
                var Media = obj.__metadata.media_src;
                var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                window.open(sMedia);
            },

            onAttachItemOpen5: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel4").getObject();
                // window.open(obj.Uri);
                var Media = obj.__metadata.media_src;
                var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                window.open(sMedia);
            },
            //End

            //Delete Files from Attachment
            onDeleteFileItem: function (oEvent) {
                var BlockName;

                if (oDataModel.oData.AttachmentSet.results.length > 0) {
                    for (var i = 0; i < oDataModel.oData.AttachmentSet.results.length; i++) {


                        if (oDataModel.oData.AttachmentSet.results[i].FileName == oEvent.getSource().getFileName()) {
                            BlockName = oDataModel.oData.AttachmentSet.results[i].BlockType
                            oDataModel.oData.AttachmentSet.results.splice(i, 1);

                        }


                        if (AttachModel1.oData.length > 0) {
                            if (BlockName === "USecondStageAdvise") {
                                AttachModel1.oData.splice(i, 1);

                                AttachModel1.refresh();
                                AttachModel1.updateBindings()
                            }
                        }

                        if (AttachModel2.oData.length > 0) {
                            if ((BlockName === "UBoardNote") || (BlockName === "UShowCauseNotice")) {
                                AttachModel2.oData.splice(i, 1);

                                AttachModel2.refresh();
                                AttachModel2.updateBindings()
                            }
                        }
                        if (AttachModel3.oData.length > 0) {
                            if (BlockName === "UFinalOrder") {
                                AttachModel3.oData.splice(i, 1);

                                AttachModel3.refresh();
                                AttachModel3.updateBindings()
                            }

                        }
                        if (AttachModel4.oData.length > 0) {
                            if (BlockName === "UDADecision") {
                                AttachModel4.oData.splice(i, 1);

                                AttachModel4.refresh();
                                AttachModel4.updateBindings()
                            }

                        }

                    }
                }

                oDataModel.refresh();
                oDataModel.updateBindings()


            },

            //To auto populate the punishment date according to final order date and blocks

            onSelectFinalDate: function (oEvent) {
                var date = this.getView().byId("idPIssueDate").getDateValue();
                var FinalIDate = date.getDate() + "." + (date.getMonth() + 1) + "." + date.getFullYear();
                // var FinalIDate = this.dateForSap(new Date(date));
                var PunYear = "", PunMonth = "";

                that.onSelectPunishment();

                var PunData = that.getView().getModel("oDataModel").getData();


                if ((!PunData.Syears == undefined) || (!PunData.Syears == "")) {
                    PunYear = PunData.Syears;
                    PunMonth = "";
                }

                if ((!PunData.Scyears == undefined && !PunData.Scmonths == undefined) || (!PunData.Scyears == "" && !PunData.Scmonths == "")) {
                    PunYear = PunData.Scyears;
                    PunMonth = PunData.Scmonths;
                }

                if ((!PunData.Proyears == undefined && !PunData.Promonths == undefined) || (!PunData.Proyears == "" && !PunData.Promonths == "")) {
                    PunYear = PunData.Proyears;
                    PunMonth = PunData.Promonths;
                }

                if ((!PunData.Redyears == undefined && !PunData.Redmonth == undefined) || (!PunData.Redyears == "" && !PunData.Redmonth == "")) {
                    PunYear = PunData.Redyears;
                    PunMonth = PunData.Redmonth;
                }

                that.validateDateValue(oEvent);

                if ((!FinalIDate == undefined) || (!FinalIDate == "")) {
                    that.getView().getModel("SSA").read("/PunishEndDateSet(FinalIssueDate='" + FinalIDate + "',Years='" + PunYear + "',Months='" + PunMonth + "')", {
                        success: (that.getPunDateSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },

            getPunDateSuccess: function (oData) {

                that.getView().getModel("oDataModel").setProperty("/PunishEndDate", oData.PunishEDate);

            },

            //Date format
            dateForSap: function (inDate) {
                if (inDate.getFullYear() !== 1970) {

                    var tdDt = new Date(inDate);
                    var h = tdDt.getUTCHours();
                    var min = tdDt.getUTCMinutes() + 1;
                    var sec = tdDt.getUTCSeconds() + 1;

                    var uDtYyyy = '';
                    var year = '';
                    var mth = '';
                    var day = '';
                    var month = '';
                    var fDay = '';
                    year = tdDt.getFullYear();
                    mth = tdDt.getMonth();
                    day = tdDt.getDate();

                    if (mth < 10) {
                        month = (+(mth) + 1);
                        if (month < 10) {
                            month = "0" + month;
                        }
                    } else
                        month = "" + (+(mth) + 1);
                    if (day < 10)
                        fDay = '0' + day;
                    else
                        fDay = "" + day;
                    uDtYyyy = year + "-" + month + "-" + fDay;

                    var outDate = uDtYyyy + "T" + h + ":" + min + ":" + sec;
                    return outDate;
                }
            },

            //Navigate to Over view
            onPressBack: function () {
                this.getOwnerComponent().getRouter().navTo("ssaOverview");
            },

            //Payload
            onPressSubmit: function (oEvent) {

                sap.ui.core.BusyIndicator.show(0);

                that.getView().getModel("oDataModel").setProperty("/Persk", GValue);
                that.getView().getModel("oDataModel").setProperty("/GradeText", GText);
                // that.getView().getModel("oDataModel").setProperty("/SalStages", SValue);

                // var GrVal = that.getView().getModel("oDataModel").oData.Persk.split(' - ')[0];

                // var GrText = that.getView().getModel("oDataModel").oData.Persk.split(' - ')[1];

                // that.getView().getModel("oDataModel").setProperty("/Persk", GrVal);
                // that.getView().getModel("oDataModel").setProperty("/GradeText", GrText);



                var dataModel = this.getView().getModel("oDataModel");
                var jModel = new sap.ui.model.json.JSONModel();
                var Data = dataModel.getData();
                Data = dataModel.getJSON();
                jModel.setJSON(Data);

                // oDataModel.refresh();
                // oDataModel.updateBindings();

                jModel.oData.SecStageAdviceDate = this.dateForSap(new Date(jModel.oData.SecStageAdviceDate));
                jModel.oData.DaDecisionDate = this.dateForSap(new Date(jModel.oData.DaDecisionDate));
                jModel.oData.DateVigiSent = this.dateForSap(new Date(jModel.oData.DateVigiSent));
                jModel.oData.RcvdConsid = this.dateForSap(new Date(jModel.oData.RcvdConsid));
                jModel.oData.ResentConsid = this.dateForSap(new Date(jModel.oData.ResentConsid));
                jModel.oData.FinalApprvl = this.dateForSap(new Date(jModel.oData.FinalApprvl));
                jModel.oData.BoardSentConsult = this.dateForSap(new Date(jModel.oData.BoardSentConsult));
                jModel.oData.BoardRcvd = this.dateForSap(new Date(jModel.oData.BoardRcvd));
                jModel.oData.BoardReconsidRcvd = this.dateForSap(new Date(jModel.oData.BoardReconsidRcvd));
                jModel.oData.BoardReconsidResent = this.dateForSap(new Date(jModel.oData.BoardReconsidResent));
                jModel.oData.ShowCauseDate = this.dateForSap(new Date(jModel.oData.ShowCauseDate));
                jModel.oData.HearDate = this.dateForSap(new Date(jModel.oData.HearDate));
                jModel.oData.FinalIssueDate = this.dateForSap(new Date(jModel.oData.FinalIssueDate));
                jModel.oData.PunishEndDate = this.dateForSap(new Date(jModel.oData.PunishEndDate));
                jModel.oData.AckdDate = this.dateForSap(new Date(jModel.oData.AckdDate));
                jModel.oData.Stage1DateSOD = this.dateForSap(new Date(jModel.oData.Stage1DateSOD));

                if (that.getView().byId("idCB1").getSelected() == true) {
                    jModel.oData.PunOBDCell = true;
                } if (that.getView().byId("idCB2").getSelected() == true) {
                    jModel.oData.PunBPSCell = true;
                } if (that.getView().byId("idCB3").getSelected() == true) {
                    jModel.oData.PunSalaryCell = true;
                } if (that.getView().byId("idCB4").getSelected() == true) {
                    jModel.oData.PunPPGCell = true;
                }

                this.submitFlag;

                if (oEvent.getSource().mProperties.text === "Save") {
                    this.submitFlag = "S"
                    jModel.oData.ActionType = "S2S"
                }
                else {
                    jModel.oData.ActionType = "S2C"
                    this.submitFlag = "C"
                }


                //Conversion of Create Date for attachment
                for (let i = 0; i < jModel.oData.AttachmentSet.results.length; i++) {
                    if (jModel.oData.AttachmentSet.results[i].CreateDate !== undefined) {
                        jModel.oData.AttachmentSet.results[i].CreateDate = this.dateForSap(new Date(jModel.oData.AttachmentSet.results[i].CreateDate));
                    }
                }

                //If Save
                if (that.submitFlag === "S") {
                    this.getView().getModel("SSA").create("/dm_stage2Set", jModel.oData, {
                        success: function (oData, response) {
                            sap.ui.core.BusyIndicator.hide(0);
                            // sap.m.MessageBox.success("Data Saved Successfully");
                            var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                            sap.m.MessageBox.success("Data Saved Successfully"
                                , {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                    title: "Success",
                                    actions: [sap.m.MessageBox.Action.OK],
                                    onClose: function () {
                                        // window.open(window.document.URL, false);
                                        window.location.reload();
                                    }
                                });
                        }.bind(this),
                        error: (that._fBackEndInvocationError)
                    });
                }
                //If Completed
                else if (that.submitFlag === "C") {
                    if (this.validateForm()) {
                        this.getView().getModel("SSA").create("/dm_stage2Set", jModel.oData, {
                            success: function (oData, response) {
                                sap.ui.core.BusyIndicator.hide(0);
                                // sap.m.MessageBox.success("Second Stage Advice Completed");
                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                                sap.m.MessageBox.success("Second Stage Advice Completed"
                                    , {
                                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                                        title: "Success",
                                        actions: [sap.m.MessageBox.Action.OK],
                                        onClose: function () {
                                            that.onPressBack();
                                        }
                                    });
                            }.bind(this),
                            error: (that._fBackEndInvocationError)
                        });
                    }

                }


            },

            validateDateValue: function (oEvent) {

                var that = this;
                var mandFields = ["idSSADate", "idDADate", "idSentVDDate", "idReceivedDate", "idResentDate", "idFARDate",
                    "idI", "idIss", "idIssue", "idIs", "idNoticeDate", "idNoticeAckDate", "idPIssueDate", "idAckDate"];
                var selectedId = oEvent.getSource().getId().split("--")[oEvent.getSource().getId().split("--").length - 1];

                // for (var i = 0; i < mandFields.length; i++) {
                //     if (selectedId === mandFields[i]) {
                //         // var j = i;
                //         for (var j = i; j < mandFields.length - 1; j++) {
                //             var dateInput = that.getView().byId(mandFields[i]).getDateValue();
                //             that.getView().byId(mandFields[j + 1]).setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
                //             that.getView().byId(mandFields[j + 1]).setValue(null);
                //         }
                //     }
                // }

                for (var i = 0; i < mandFields.length; i++) {
                    if (selectedId === mandFields[i]) {
                        for (var j = i; j < mandFields.length - 1; j++) {
                            var dateInput = that.getView().byId(mandFields[i]).getDateValue();
                            that.getView().byId(mandFields[i]).setValueState("None");
                            that.getView().byId(mandFields[j + 1]).setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
                            that.getView().byId(mandFields[j + 1]).setValue(null);
                        }
                        for (var k = i; k > 0; k--) {
                            var dateInput = that.getView().byId(mandFields[i]).getDateValue();
                            that.getView().byId(mandFields[k - 1]).setMinDate(new Date('1900', '01', '01'));
                            if (dateInput < that.getView().byId(mandFields[k - 1]).getDateValue()) {
                                sap.m.MessageBox.show(" Date entered cannot be greater than the previous dates. Either correct entered date or correct the previous date and enter all the dates again.", {
                                    icon: sap.m.MessageBox.Icon.error,
                                    title: "Error"
                                });
                                this.getView().byId(mandFields[i]).setValueState("Error");
                                that.getView().byId(mandFields[i]).setValue(null);

                                break;
                            }
                            else {
                                this.getView().byId(mandFields[i]).setValueState("None");
                            }
                        }

                    }
                }

            },

            //Can't edit the dates manually (Mandatory use of datepicker)
            onAfterRendering: function () {

                this.fnattachEvent();
                this.onRegexChange();

            },

            fnattachEvent: function () {

                ["idSSADate", "idDADate", "idSentVDDate", "idReceivedDate", "idResentDate",

                    "idFARDate", "idI", "idIss", "idIssue", "idIs", "idNoticeDate", "idNoticeAckDate", "idPIssueDate",

                    "idAckDate", "idDADecision", "idSSAApr", "idAppRVIG", "idTypePunishment", "idBasis", "idBasis1", "idGradeRed", "idTimeline"].forEach(function (item, index) {

                        that.getView().byId(item).attachBrowserEvent("keydown", function (e) {

                            if (e.keyCode !== 13 && e.keyCode !== 46 && e.keyCode !== 8) {

                                e.preventDefault();

                            }

                        });

                    });

            },
            //End

            //Mouse scroll off for punishment list fields

            onRegexChange: function () {

                ["idNoYears", "idNoStages", "idNoYears1", "idNoMonths", "idSStages", "idNoY", "idNoMon", "idNoYears4", "idNoMonths3"].forEach(function (item, index) {

                    that.getView().byId(item).attachBrowserEvent("mousewheel", function (oEvent) {

                        oEvent.preventDefault();

                    });
                });

            },


            // //Error Call
            // _fBackEndInvocationError: function (oData, response) {

            //     sap.ui.core.BusyIndicator.hide();
            //     var sMsg;
            //     if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
            //         sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
            //     } else {
            //         sMsg = oData.responseText;
            //     }
            //     sap.m.MessageBox.error(sMsg);
            // },
            //Error call fn
            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;

                try {
                    if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                        sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                    } else {
                        sMsg = oData.responseText;
                    }
                } catch (error) {
                    sMsg = oData.responseText;

                }
                sap.m.MessageBox.error(sMsg);
            },

            onPressPrevious: function(oEvent){
                // var obj = oEvent.getSource().getBindingContext("oGlobalModel").getObject();
                // thatV.getView().getModel("oGlobalModel").setProperty("/CaseId", obj.CaseId);
                var obj = oEvent.getSource().oPropagatedProperties.oModels.oGlobalModel.oData;
                this.getView().getModel("oGlobalModel").setProperty("/CaseId", obj.CaseId);
                var CaseId = obj.CaseId;
                var InqSource = "INQUIRY";
                if (!CaseId) {
                    CaseId = "";
                } else {
                    var index = CaseId.indexOf("/");
                    CaseId = CaseId.slice(0, index) + "-" + CaseId.slice(index + 1)
                }

                this.getView().getModel("oGlobalModel").setProperty("/Uprn", obj.Uprn);
                if (!obj.Uprn) {
                    var Uprn = "";
                } else {
                    var Uprn = obj.Uprn.split("/")[0] + "-" + obj.Uprn.split("/")[1] + "-" + obj.Uprn.split("/")[2] + "-" + obj.Uprn.split("/")[3] + "-" + obj.Uprn.split("/")[4] + "-" + obj.Uprn.split("/")[5] + "-" + obj.Uprn.split("/")[6];
                }
                that.getOwnerComponent().getRouter().navTo("inqView", {
                    CaseId: CaseId,
                    QueueRefNo: obj.QueueRefNo,
                    Uprn: Uprn,
                    Pfid: obj.Pfid,
                    InqSource: InqSource,
                }); 
            }
        });
    });
