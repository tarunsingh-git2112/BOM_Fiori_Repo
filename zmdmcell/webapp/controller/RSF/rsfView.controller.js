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
        var that, oDataModel, CaseId, sCaseId, Uprn, sUprn, Pfid, EmpType, persk, AttachModel, attData, inqConducted, GValue, GraVal, GraTe, GText, SValue;
        return Controller.extend("zdmreviewstage.controller.RSF.rsfView", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("rsfView").attachPatternMatched(this.onObjectMatched, this);
                that = this;

            },

            onObjectMatched: function (oEvent) {
                sap.ui.core.BusyIndicator.show();
                this.removeValueState();
                attData = { results: [] };
                AttachModel = new sap.ui.model.json.JSONModel();

                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");

                var date = new Date(); //new Date('2022', '1', '27')
                this.getView().getModel("oGlobalModel").setProperty("/minDateMonthYr", new Date('1900', '01', '01'));
                this.getView().getModel("oGlobalModel").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth(), date.getDate()));

                CaseId = (oEvent.getParameter('arguments').CaseId);
                if (!CaseId) {
                    CaseId = "";
                } else {
                    var index = CaseId.indexOf("-");
                    CaseId = CaseId.slice(0, index) + "/" + CaseId.slice(index + 1)
                }
                Uprn = (oEvent.getParameter('arguments').Uprn);
                if (!Uprn) {
                    Uprn = "";
                } else {
                    Uprn = Uprn.split("-")[0] + "-" + Uprn.split("-")[1] + "/" + Uprn.split("-")[2] + "/" + Uprn.split("-")[3] + "/" + Uprn.split("-")[4] + "/" + Uprn.split("-")[5] + "/" + Uprn.split("-")[6] + "/" + Uprn.split("-")[7] + "-" + Uprn.split("-")[8];
                }
                Pfid = (oEvent.getParameter('arguments').Pfid);
                //CaseStatus = (oEvent.getParameter('arguments').CaseStatus).toString();
                persk = (oEvent.getParameter('arguments').persk);


                this.getView().getModel("oGlobalModel").setProperty("/CaseId", CaseId);
                sCaseId = encodeURIComponent(CaseId.trim());

                this.getView().getModel("oGlobalModel").setProperty("/Uprn", Uprn);
                sUprn = encodeURIComponent(Uprn.trim());

                this.getView().getModel("oGlobalModel").setProperty("/Pfid", Pfid);
                //  this.getView().getModel("oGlobalModel").setProperty("/CaseStatus", CaseStatus);
                this.getView().getModel("oGlobalModel").setProperty("/persk", persk);


                this.getView().getModel("oGlobalModel").setProperty("/StopIncrement", false);
                this.getView().getModel("oGlobalModel").setProperty("/ReductionPay", false);
                this.getView().getModel("oGlobalModel").setProperty("/ReductionGrade", false);
                this.getView().getModel("oGlobalModel").setProperty("/HoldPromotion", false);
                this.getView().getModel("oGlobalModel").setProperty("/RecoveryPay", false);
                this.getView().getModel("oGlobalModel").setProperty("/ReductionPension", false);
                this.getView().getModel("oGlobalModel").setProperty("/EnhancedReduced", false);
                this.getView().getModel("oGlobalModel").setProperty("/RedPensionOneThird", false);
                this.getView().getModel("oGlobalModel").setProperty("/InqNeeded", false);

                // ============UAT changes=================
                this.getView().getModel("oGlobalModel").setProperty("/RetiredOfficer", false);
                this.getView().getModel("oGlobalModel").setProperty("/ssaApproval", false);
                // this.getView().getModel("oGlobalModel").setProperty("/BoardYes", false);
                this.getView().getModel("oGlobalModel").setProperty("/ssaApprovalRcvd", false);
                this.getView().byId("idInqLink").setVisible(false);
                this.getView().getModel("oGlobalModel").setProperty("/RedPensionTimeline", false);


                // ==========================================

                that.getView().getModel("RSF").read("/ReviewStageSet(CaseId='" + sCaseId + "',Uprn='" + sUprn + "',Pernr='" + Pfid + "')", {
                    success: (that.getCaseDetailsSuccess),
                    error: (that._fBackEndInvocationError)
                });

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

            getCaseDetailsSuccess: function (oData) {

                oDataModel = new sap.ui.model.json.JSONModel(oData);
                that.getView().setModel(oDataModel, "oDataModel");
                oDataModel.setDefaultBindingMode("TwoWay");

                that.getView().getModel("oDataModel").setData(oData);

                //-----4/11

                that.getView().getModel("oGlobalModel").setProperty("/Name", oData.Name);
                that.getView().getModel("oGlobalModel").setProperty("/Position", oData.Position);

                if (oData.ACTION_TAKEN === "Yes" || oData.ACTION_TAKEN === "YES") {
                    inqConducted = true;

                }
                else {
                    inqConducted = false;

                }

                var dropdownModelDecision = new sap.ui.model.json.JSONModel();
                dropdownModelDecision.setData([]);
                that.getView().setModel(dropdownModelDecision, "dropdownModelDecision");

                EmpType = oData.EmpType;
                GraVal = oData.GradeRed;
                GraTe = oData.Gradetext;

                that.onSelectPunishment();
                that.onSelectDecision();


                //-04/11

                if (EmpType === "OF") {
                    that.getView().getModel("oGlobalModel").setProperty("/Officer", true);
                    that.getView().getModel("oGlobalModel").setProperty("/AwardStaff", false);

                }
                // else if ((EmpType === "AS")) {
                //     that.getView().getModel("oGlobalModel").setProperty("/AwardStaff", true);
                //     that.getView().getModel("oGlobalModel").setProperty("/Officer", false);
                // }

                else if (EmpType === "AS") {
                    that.getView().getModel("oGlobalModel").setProperty("/AwardStaff", true);
                    that.getView().getModel("oGlobalModel").setProperty("/Officer", false);
                }
                else if (EmpType === "RO") {
                    if (oData.SubEmpType === "AS") {
                        that.getView().getModel("oGlobalModel").setProperty("/AwardStaff", true);
                        that.getView().getModel("oGlobalModel").setProperty("/Officer", false);
                    }
                    else {
                        that.getView().getModel("oGlobalModel").setProperty("/AwardStaff", false);
                        that.getView().getModel("oGlobalModel").setProperty("/Officer", true);
                    }

                }

                //Changes done on 3/12

                // else {
                //     sap.m.MessageBox.error("No employee type found");
                //     return;
                // }

                //end

                var aFilter = [];

                aFilter.push(new Filter("EMP_TYPE", FilterOperator.EQ, EmpType));

                that.getView().getModel("RSF").read("/Stage_decisionSet", {
                    filters: aFilter,
                    success: function (oData) {
                        // sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModelDecision").setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });

                var aFilterAtt = [];

                aFilterAtt.push(new Filter("CaseId", FilterOperator.EQ, CaseId));

                that.getView().getModel("RSF").read("/AttachmentSet", {
                    filters: aFilterAtt,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();

                        // attData.results.push(oData.results);
                        //  that.getView().getModel("AttachModel").oData.results.push(oData);
                        // var attData = that.getView().getModel("AttachModel").getData();
                        that.getView().getModel("AttachModel").setData(oData.results);

                    },
                    error: (that._fBackEndInvocationError)


                });

                that.setDisplayform(oData);

            },

            onSelectPunishment: function () {
                var selectedKey = this.getView().byId("idTypePunishment").getSelectedKey();

                if ((selectedKey === "18" && EmpType === "AS") || (selectedKey === "27" && EmpType === "OF")) {
                    this.getView().getModel("oGlobalModel").setProperty("/StopIncrement", true);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionGrade", false);
                    this.getView().getModel("oGlobalModel").setProperty("/HoldPromotion", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RecoveryPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPension", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RedPensionOneThird", false);
                }

                else if ((selectedKey === "23" && EmpType === "AS") || (selectedKey === "26" && EmpType === "OF")) {
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPay", true);
                    this.getView().getModel("oGlobalModel").setProperty("/StopIncrement", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionGrade", false);
                    this.getView().getModel("oGlobalModel").setProperty("/HoldPromotion", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RecoveryPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPension", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RedPensionOneThird", false);
                }
                else if (selectedKey === "31" && EmpType === "OF") {
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionGrade", true);
                    this.getView().getModel("oGlobalModel").setProperty("/StopIncrement", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/HoldPromotion", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RecoveryPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPension", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RedPensionOneThird", false);

                    var dropdownModelGrade = new sap.ui.model.json.JSONModel();
                    dropdownModelGrade.setData([]);
                    that.getView().setModel(dropdownModelGrade, "dropdownModelGrade");

                    var aFilter = [];

                    aFilter.push(new Filter("PERNR", FilterOperator.EQ, Pfid));

                    that.getView().getModel("RSF").read("/GRADESet", {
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
                }
                else if (selectedKey === "30" && EmpType === "OF") {
                    this.getView().getModel("oGlobalModel").setProperty("/RecoveryPay", true);
                    this.getView().getModel("oGlobalModel").setProperty("/StopIncrement", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionGrade", false);
                    this.getView().getModel("oGlobalModel").setProperty("/HoldPromotion", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPension", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RedPensionOneThird", false);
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
                }
                else if (selectedKey === "35" && EmpType === "RO") {
                    this.getView().getModel("oGlobalModel").setProperty("/RedPensionOneThird", true);
                    this.getView().getModel("oGlobalModel").setProperty("/StopIncrement", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionGrade", false);
                    this.getView().getModel("oGlobalModel").setProperty("/HoldPromotion", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RecoveryPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPension", false);
                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPension", false);
                    this.getView().getModel("oGlobalModel").setProperty("/StopIncrement", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ReductionGrade", false);
                    this.getView().getModel("oGlobalModel").setProperty("/HoldPromotion", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RecoveryPay", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RedPensionOneThird", false);

                }

            },

            //Grade selection for stage
            onSelectGrade: function (oEvent) {

                var dropdownModelStage = new sap.ui.model.json.JSONModel();
                dropdownModelStage.setData([]);
                that.getView().setModel(dropdownModelStage, "dropdownModelStage");

                // GValue = oEvent.mParameters.value.split(' - ')[0];
                // GText = oEvent.mParameters.value.split(' - ')[1];
                // GValue = this.getView().getModel("oDataModel").getProperty("/GradeRed");
                // GText = this.getView().getModel("oDataModel").getProperty("/Gradetext");

                var GradeT = this.getView().byId("idGradeRed").getSelectedKey();

                if ((!GraVal && !GraTe) || GradeT) {
                    GValue = GradeT.split(" - ")[0];
                    GText = GradeT.split(" - ")[1];
                } else {
                    GValue = GraVal;
                    GText = GraTe;
                }

                var aFilter = [];


                aFilter.push(new Filter("Pernr", FilterOperator.EQ, Pfid));
                aFilter.push(new Filter("GradeValue", FilterOperator.EQ, GValue));

                if (GValue) {
                    that.getView().getModel("RSF").read("/GrStageSet", {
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


            onSelectAppVIG: function () {

                if (this.getView().byId("idAppRVIG").getSelectedKey() === "Yes") {
                    this.getView().getModel("oGlobalModel").setProperty("/ssaApprovalRcvd", true);
                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/ssaApprovalRcvd", false);
                }
            },

            // onBoardSelect: function () {

            //     if (this.getView().byId("idBoard").getSelectedKey() === "Yes") {
            //         this.getView().getModel("oGlobalModel").setProperty("/BoardYes", true);
            //     }
            //     else {
            //         this.getView().getModel("oGlobalModel").setProperty("/BoardYes", false);
            //     }
            // },

            //Punishment field visibility based on Year/Months
            onSelectYearsorMonths: function () {

                if (this.getView().byId("idTimeline").getSelectedKey() === "Years and/or Months") {
                    this.getView().getModel("oGlobalModel").setProperty("/RedPensionTimeline", true);
                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/RedPensionTimeline", false);
                }
            },

            //Second stage advice visibility based on yes or no
            onSSAApprovalSelect: function () {

                if (this.getView().byId("idSSAApr").getSelectedKey() === "Yes") {
                    this.getView().getModel("oGlobalModel").setProperty("/ssaApproval", true);
                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/ssaApproval", false);
                }
            },

            onPressInquiryLink: function () {
                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");

                oCrossAppNavigator.isIntentSupported(["DMCellRCIF-update"])

                    .done(function (aResponses) { })

                    .fail(function () { });

                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({

                    target: {

                        semanticObject: "DMCellRCIF",
                        action: "update"
                    },
                    params: {

                        "CaseId": CaseId,
                        "Uprn": Uprn,
                        "Pernr": Pfid,
                        "INQ_SOURCE": "REVIEW"


                    }

                }));

                var url = window.location.href.split('#')[0] + hash;

                sap.m.URLHelper.redirect(url, true);
            },

            onSelectInqNeeded: function () {
                if (this.getView().byId("idInqNeeded").getSelectedKey() === "Yes") {
                    this.getView().byId("idInqLink").setVisible(true);
                }
                else {
                    this.getView().byId("idInqLink").setVisible(false);
                }

            },

            onSelectDecision: function () {
                if (this.getView().byId("idAppAuthDeci").getSelectedKey() === "Review Dismissed") {
                    this.getView().getModel("oGlobalModel").setProperty("/EnhancedReduced", false);
                    this.getView().getModel("oGlobalModel").setProperty("/InqNeeded", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RetiredOfficer", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ssaApproval", false);
                    // this.getView().getModel("oGlobalModel").setProperty("/BoardYes", false);
                    this.getView().byId("idInqLink").setVisible(false);
                }
                else if (this.getView().byId("idAppAuthDeci").getSelectedKey() === "Exonerated") {
                    this.getView().getModel("oGlobalModel").setProperty("/EnhancedReduced", false);
                    this.getView().getModel("oGlobalModel").setProperty("/InqNeeded", false);
                    this.getView().getModel("oGlobalModel").setProperty("/RetiredOfficer", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ssaApproval", false);
                    // this.getView().getModel("oGlobalModel").setProperty("/BoardYes", false);
                    this.getView().byId("idInqLink").setVisible(false);
                }
                else if (this.getView().byId("idAppAuthDeci").getSelectedKey() === "Punishment Reduced") {
                    this.getView().getModel("oGlobalModel").setProperty("/EnhancedReduced", true);
                    if (inqConducted) {
                        this.getView().getModel("oGlobalModel").setProperty("/InqNeeded", false);
                    }
                    else {
                        this.getView().getModel("oGlobalModel").setProperty("/InqNeeded", true);
                    }

                    //change emp type here for Retired Employee and Award Staff=== UAT2
                    if (EmpType === "RO") {
                        that.getView().getModel("oGlobalModel").setProperty("/RetiredOfficer", true);
                    }
                    else {
                        that.getView().getModel("oGlobalModel").setProperty("/RetiredOfficer", false);
                    }
                }
                else if (this.getView().byId("idAppAuthDeci").getSelectedKey() === "Punishment Enhanced") {
                    this.getView().getModel("oGlobalModel").setProperty("/EnhancedReduced", true);
                    if (inqConducted) {
                        this.getView().getModel("oGlobalModel").setProperty("/InqNeeded", false);
                    }
                    else {
                        this.getView().getModel("oGlobalModel").setProperty("/InqNeeded", true);
                    }

                    //change emp type here for Retired Employee and Award Staff=== UAT2
                    if (EmpType === "RO") {
                        that.getView().getModel("oGlobalModel").setProperty("/RetiredOfficer", true);
                    }
                    else {
                        that.getView().getModel("oGlobalModel").setProperty("/RetiredOfficer", false);
                    }
                }
                this.onSelectInqNeeded();

            },

            //Non editable after the data has been saved
            setDisplayform: function (oData) {
                var enble;

                if (oData.NoEditflag == true) {
                    enble = false;
                } else {
                    enble = true;
                }

                ["idRevCallDate", "idRevAppDate", "idAppRecvDate", "idAppAuth", "idRevNoteDate", "idInqNeeded", "idSSAApr", "idSentVDDate", "idReceivedDate",
                    // "idResentDate", "idAppRVIG", "idFARDate", "idRemarks3", "idI", "idIss", "idIssue", "idIs", "idRemarks",
                    "idResentDate", "idAppRVIG", "idFARDate", "idRemarks3",
                    "idReconCallDate", "idRecAppDate", "idReconRecvDate", "idReconAuth", "idAppNoteDate", "idAppAuthDeci", "idRevOrderDate", "idTypePunishment", "idBasis", "idNoYears", "idBasis1", "idNoStages", "idNoYears1", "idNoMonths", "idGradeRed", "idSStages",
                    "idNoY", "idNoMon", "idFAmount", "idFAmount1", "idTimeline", "idNoYears4", "idNoMonths3"
                ].forEach(function (item) {
                    that.getView().byId(item).setEditable(enble);
                });

                that.getView().byId("idSave").setEnabled(enble);


            },



            //Attachment
            onAttachItemOpen: function (oEvent) {

                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                // window.open(obj.Uri);
                var Media = obj.__metadata.media_src;
                var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                window.open(sMedia);
            },

            // onFileDeleted: function (oEvent) {
            //     var attData = {};
            //     var oModel = this.getView().getModel("RSF");

            //     var FileName = oEvent.getSource().getFileName();
            //     attData.CaseId = CaseId;
            //     attData.FileName = FileName;
            //     if (CaseId) {
            //         this.slug = CaseId + "|" + FileName + "|";
            //         var oHeader = {
            //             "x-csrf-token": oModel.getSecurityToken(),
            //             slug: this.slug
            //         };
            //         jQuery.ajax({
            //             type: "DELETE",
            //             url: oModel.sServiceUrl + "/AttachmentSet(CaseId = '" + CaseId + "',FileName = '" + FileName + "')/$value",
            //             headers: oHeader,
            //             cache: false,
            //             contentType: false,
            //             processData: false,
            //             data: attData,
            //             async: true,
            //             success: function (e, t) {
            //                 debugger;
            //             },
            //             error: function (e, t) {
            //                 debugger;
            //             }
            //         })
            //     }
            // },

            onFileDeleted: function (oEvent) {
                var attData = {};
                var oModel = that.getView().getModel("RSF");
                var FileName = oEvent.getSource().getFileName();
                attData.CaseId = CaseId;
                attData.FileName = FileName;

                MessageBox.warning("Are you sure you want to Delete the file?", {
                    actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
                    emphasizedAction: MessageBox.Action.OK,
                    onClose: function (sAction) {
                        if (sAction === "CANCEL") {
                            sap.m.MessageToast.show("Cancelled");
                        }
                        if (sAction === "OK") {

                            if (CaseId) {
                                that.slug = CaseId + "|" + Pfid + "|" + FileName;
                                var oHeader = {
                                    "x-csrf-token": oModel.getSecurityToken(),
                                    slug: that.slug
                                };
                                jQuery.ajax({
                                    type: "DELETE",
                                    url: oModel.sServiceUrl + "/AttachmentSet(CaseId='" + CaseId + "',Pernr='" + Pfid + "',FileName='" + FileName + "')/$value",
                                    headers: oHeader,
                                    cache: false,
                                    contentType: false,
                                    processData: false,
                                    data: attData,
                                    async: true,
                                    success: function (e, t) {

                                        for (var i = 0; i < AttachModel.oData.length; i++) {

                                            if (AttachModel.oData[i].FileName == FileName) {
                                                AttachModel.oData.splice(i, 1);

                                            }

                                        }

                                        AttachModel.refresh();
                                        AttachModel.updateBindings()
                                    },
                                    error: function (e, t) {

                                    }
                                })
                            }
                        }
                    }

                });
            },


            onChange: function (oEvent) {

                var oUploadCollection = oEvent.getSource();

                var oView = this.getView();
                var oModel = oView.getModel("RSF");
                var array = [];
                array.push(oEvent.getParameters().files[0]);
                oModel.refreshSecurityToken();
                // Header Token
                var oCustomerHeaderToken = new UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: oModel.getSecurityToken()
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                array[0].CaseId = CaseId;
                array[0].FileName = array[0].name;
                array[0].Size = array[0].size;
                array[0].MimeType = array[0].type;

                //  attData.results.push(array[0]);

                // that.getView().getModel("AttachModel").push(array[0]);

                var jmodel = this.getView().getModel("AttachModel").getData();
                jmodel.push(array[0]);

                // AttachModel.updateBindings();
                //  AttachModel.refresh();


            },


            onBeforeUploadStarts: function (oEvent) {

                var oCustomerHeaderSlug = new UploadCollectionParameter({
                    name: "slug",
                    value: oEvent.getParameter("fileName")
                });
                oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
            },
            //End

            mandtPopup: function (Idparam) {
                var sMessage = "Please enter all mandatory fields.";
                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                    .length;
                sap.m.MessageBox.error(sMessage, {
                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                });
                sap.ui.core.BusyIndicator.hide();

                this.getView().byId(Idparam).setValueState("Error");
            },

            onPressSave: function (oEvent) {

                sap.ui.core.BusyIndicator.show();

                // var GrVal = that.getView().getModel("oDataModel").oData.GradeRed.split(' - ')[0];
                // var GrText = that.getView().getModel("oDataModel").oData.GradeRed.split(' - ')[1];

                that.getView().getModel("oDataModel").setProperty("/GradeRed", GValue);
                that.getView().getModel("oDataModel").setProperty("/Gradetext", GText);



                //=============Attachment Start=====================
                var Uploaddata = this.getView().byId("UploadCollection").getItems();
                // var data = attData.results;
                var data = this.getView().getModel("AttachModel").getData();
                var attacharry = [];
                var oServiceModel = this.getView().getModel("RSF");
                if (Uploaddata.length > 0) {
                    // this.onSubmitdetais();
                    for (var i = 0; i < data.length; i++) {
                        var obj = data[i];
                        obj.childarray = [];
                        for (var j = 0; j < Uploaddata.length; j++) {
                            var obj1 = Uploaddata[j];
                            if (obj.FileName === obj1.getFileName()) {
                                obj.childarray.push(obj1);
                                attacharry.push(obj);
                            }
                        }
                    }
                    for (var i in attacharry) {
                        this.slug = CaseId + "|" + Pfid + "|" + attacharry[i].FileName;
                        var e = {
                            "x-csrf-token": oServiceModel.getSecurityToken(),
                            slug: this.slug
                        }

                        jQuery.ajax({

                            type: "POST",

                            url: oServiceModel.sServiceUrl + "/AttachmentSet",

                            headers: e,

                            cache: false,

                            contentType: false,

                            processData: false,

                            data: attacharry[i],

                            async: true,

                            success: function (oData, response) {

                                // sReqId = "";

                            },
                            error: function (error, response) {

                            }

                        })
                    }
                }
                //========================Attachment End========================

                if (this.getView().byId("idRevAppDate").getValue() === "" && this.getView().byId("idRevAppDate").getVisible() === true) {

                    this.mandtPopup("idRevAppDate");
                    return
                }
                else {
                    this.removeValueState();
                }
                if (
                    this.getView().byId("idAppRecvDate").getValue() === "" && this.getView().byId("idAppRecvDate").getVisible() === true) {

                    this.mandtPopup("idAppRecvDate");
                    return
                }
                else {
                    this.removeValueState();
                }
                if (
                    this.getView().byId("idAppAuth").getSelectedKey() === "" && this.getView().byId("idAppAuth").getVisible() === true) {

                    this.mandtPopup("idAppAuth");
                    return
                }
                else {
                    this.removeValueState();
                }
                if (
                    this.getView().byId("idRevNoteDate").getValue() === "" && this.getView().byId("idRevNoteDate").getVisible() === true) {
                    this.mandtPopup("idRevNoteDate");
                    return
                }
                else {
                    this.removeValueState();
                }
                if (
                    this.getView().byId("idAppAuthDeci").getSelectedKey() === "" && this.getView().byId("idAppAuthDeci").getVisible() === true) {
                    this.mandtPopup("idAppAuthDeci");
                    return
                }
                else {
                    this.removeValueState();
                }
                if (
                    this.getView().byId("idRevOrderDate").getValue() === "" && this.getView().byId("idRevOrderDate").getVisible() === true) {
                    this.mandtPopup("idRevOrderDate");
                    return
                }
                else {
                    this.removeValueState();
                }
                //   this.getView().byId("idAppAuthDeci2").getSelectedKey() === "" ||
                // this.getView().byId("idTypePunishment").getSelectedKey() === "")


                //----------------UAT changes START ----------------
                if (this.getView().getModel("oGlobalModel").getProperty("/EnhancedReduced") === true) {
                    if (this.getView().byId("idTypePunishment").getSelectedKey() === "" && this.getView().byId("idTypePunishment").getVisible() === true) {
                        this.mandtPopup("idTypePunishment");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                    if (this.getView().byId("idSSAApr").getSelectedKey() === "" && this.getView().byId("idSSAApr").getVisible() === true) {
                        this.mandtPopup("idSSAApr");

                        return
                    }
                    else {
                        this.removeValueState();
                    }
                }


                if (this.getView().getModel("oGlobalModel").getProperty("/ssaApproval") === true) {
                    if (this.getView().byId("idSentVDDate").getValue() === "" && this.getView().byId("idSentVDDate").getVisible() === true) {
                        this.mandtPopup("idSentVDDate");
                        return
                    }
                    else {
                        this.removeValueState();
                    }

                    if (this.getView().byId("idAppRVIG").getSelectedKey() === "" && this.getView().byId("idAppRVIG").getVisible() === true) {
                        this.mandtPopup("idAppRVIG");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                    if (this.getView().byId("idFARDate").getValue() === "" && this.getView().byId("idFARDate").getVisible() === true) {
                        this.mandtPopup("idFARDate");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                    if (this.getView().byId("idRemarks3").getValue() === "" && this.getView().byId("idRemarks3").getVisible() === true) {
                        this.mandtPopup("idRemarks3");
                        return
                    }
                    else {
                        this.removeValueState();
                    }


                }

                if (this.getView().getModel("oGlobalModel").getProperty("/ssaApprovalRcvd") === true) {
                    if (
                        this.getView().byId("idFARDate").getValue() === "" && this.getView().byId("idFARDate").getVisible() === true
                    ) {
                        this.mandtPopup("idFARDate");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                }

                if (this.getView().getModel("oGlobalModel").getProperty("/RetiredOfficer") === true) {
                    if (
                        this.getView().byId("idI").getValue() === "" && this.getView().byId("idI").getVisible() === true) {
                        this.mandtPopup("idI");
                        return
                    }
                    else {
                        this.removeValueState();
                    }


                    if (this.getView().byId("idRemarks").getValue() === "" && this.getView().byId("idRemarks").getVisible() === true) {
                        this.mandtPopup("idRemarks");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                }


                if (this.getView().getModel("oGlobalModel").getProperty("/InqNeeded") === true) {
                    if (this.getView().byId("idInqNeeded").getSelectedKey() === "" && this.getView().byId("idInqNeeded").getVisible() === true) {
                        this.mandtPopup("idInqNeeded");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                }

                //-----------------UAT changes END---------------------------

                if (this.getView().getModel("oGlobalModel").getProperty("/AwardStaff") === true) {
                    if (this.getView().byId("idReconCallDate").getValue() === "" && this.getView().byId("idReconCallDate").getVisible() === true) {
                        this.mandtPopup("idReconCallDate");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                    if (this.getView().byId("idRecAppDate").getValue() === "" && this.getView().byId("idRecAppDate").getVisible() === true) {
                        this.mandtPopup("idRecAppDate");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                    if (this.getView().byId("idReconRecvDate").getValue() === "" && this.getView().byId("idReconRecvDate").getVisible() === true) {
                        this.mandtPopup("idReconRecvDate");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                    if (this.getView().byId("idReconAuth").getSelectedKey() === "" && this.getView().byId("idReconAuth").getVisible() === true) {
                        this.mandtPopup("idReconAuth");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                    if (this.getView().byId("idAppNoteDate").getValue() === "" && this.getView().byId("idAppNoteDate").getVisible() === true) {
                        this.mandtPopup("idAppNoteDate");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                }

                if (this.getView().getModel("oGlobalModel").getProperty("/StopIncrement") === true) {
                    if (this.getView().byId("idBasis").getSelectedKey() === "" && this.getView().byId("idBasis").getVisible() === true) {
                        this.mandtPopup("idBasis");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                    if (this.getView().byId("idNoYears").getValue() === "" && this.getView().byId("idNoYears").getVisible() === true) {
                        this.mandtPopup("idNoYears");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                }
                if (this.getView().getModel("oGlobalModel").getProperty("/ReductionPay") === true) {
                    if (this.getView().byId("idBasis1").getSelectedKey() === "" && this.getView().byId("idBasis1").getVisible() === true) {
                        this.mandtPopup("idBasis1");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                    if (this.getView().byId("idNoStages").getValue() === "" && this.getView().byId("idNoStages").getVisible() === true) {
                        this.mandtPopup("idNoStages");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                    if (this.getView().byId("idNoYears1").getValue() === "" && this.getView().byId("idNoYears1").getVisible() === true) {
                        this.mandtPopup("idNoYears1");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                    if (this.getView().byId("idNoMonths").getValue() === "" && this.getView().byId("idNoMonths").getVisible() === true) {
                        this.mandtPopup("idNoMonths");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                }
                if (this.getView().getModel("oGlobalModel").getProperty("/ReductionGrade") === true) {
                    if (this.getView().byId("idGradeRed").getValue() === "" && this.getView().byId("idGradeRed").getVisible() === true) {
                        this.mandtPopup("idGradeRed");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                    if (this.getView().byId("idSStages").getValue() === "" && this.getView().byId("idSStages").getVisible() === true) {
                        this.mandtPopup("idSStages");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                }
                if (this.getView().getModel("oGlobalModel").getProperty("/HoldPromotion") === true) {
                    if (this.getView().byId("idNoY").getValue() === "" && this.getView().byId("idNoY").getVisible() === true) {
                        this.mandtPopup("idNoY");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                    if (this.getView().byId("idNoMon").getValue() === "" && this.getView().byId("idNoMon").getVisible() === true) {
                        this.mandtPopup("idNoMon");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                }
                if (this.getView().getModel("oGlobalModel").getProperty("/RecoveryPay") === true) {
                    if (this.getView().byId("idFAmount").getValue() === "" && this.getView().byId("idFAmount").getVisible() === true) {
                        this.mandtPopup("idFAmount");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                }
                if (this.getView().getModel("oGlobalModel").getProperty("/ReductionPension") === true) {
                    if (this.getView().byId("idFAmount1").getValue() === "" && this.getView().byId("idFAmount1").getVisible() === true) {
                        this.mandtPopup("idFAmount1");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                }

                if (this.getView().getModel("oGlobalModel").getProperty("/RedPensionOneThird") === true) {

                    if (this.getView().byId("idTimeline").getSelectedKey() === "" && this.getView().byId("idTimeline").getVisible() === true) {
                        this.mandtPopup("idTimeline");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                }

                if (this.getView().getModel("oGlobalModel").getProperty("/RedPensionTimeline") === true) {
                    if (this.getView().byId("idNoYears4").getValue() === "" && this.getView().byId("idNoYears4").getVisible() === true) {
                        this.mandtPopup("idNoYears4");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                    if (this.getView().byId("idNoMonths3").getValue() === "" && this.getView().byId("idNoMonths3").getVisible() === true) {
                        this.mandtPopup("idNoMonths3");
                        return
                    }
                    else {
                        this.removeValueState();
                    }
                }



                var dataModel = this.getView().getModel("oDataModel");
                var jModel = new sap.ui.model.json.JSONModel();
                var Data = dataModel.getData();
                Data = dataModel.getJSON();
                jModel.setJSON(Data);

                // oDataModel.refresh();
                // oDataModel.updateBindings();


                jModel.oData.CalledDate = this.dateForSap(new Date(jModel.oData.CalledDate));
                jModel.oData.AppDate = this.dateForSap(new Date(jModel.oData.AppDate));
                jModel.oData.AppRecDate = this.dateForSap(new Date(jModel.oData.AppRecDate));
                jModel.oData.AppPlacedAa = this.dateForSap(new Date(jModel.oData.AppPlacedAa));
                jModel.oData.ReconsiderDate = this.dateForSap(new Date(jModel.oData.ReconsiderDate));
                jModel.oData.RecAppDate = this.dateForSap(new Date(jModel.oData.RecAppDate));
                jModel.oData.RecAppRecDate = this.dateForSap(new Date(jModel.oData.RecAppRecDate));
                jModel.oData.RecNoteDate = this.dateForSap(new Date(jModel.oData.RecNoteDate));
                jModel.oData.RevOrderDate = this.dateForSap(new Date(jModel.oData.RevOrderDate));

                // ==========UAT Changes=======
                jModel.oData.DATE_VIGI_SENT = this.dateForSap(new Date(jModel.oData.DATE_VIGI_SENT));
                jModel.oData.RCVD_CONSID = this.dateForSap(new Date(jModel.oData.RCVD_CONSID));
                jModel.oData.RESENT_CONSID = this.dateForSap(new Date(jModel.oData.RESENT_CONSID));
                jModel.oData.FINAL_APPRVL = this.dateForSap(new Date(jModel.oData.FINAL_APPRVL));


                jModel.oData.BOARD_SENT_CONSULT = this.dateForSap(new Date(jModel.oData.BOARD_SENT_CONSULT));
                jModel.oData.BOARD_RECONSID_RCVD = this.dateForSap(new Date(jModel.oData.BOARD_RECONSID_RCVD));
                jModel.oData.BOARD_RECONSID_RESENT = this.dateForSap(new Date(jModel.oData.BOARD_RECONSID_RESENT));
                jModel.oData.BOARD_RCVD = this.dateForSap(new Date(jModel.oData.BOARD_RCVD));
                //=============================

                this.getView().getModel("RSF").create("/ReviewStageSet", jModel.oData, {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        // sap.m.MessageBox.success("Data Saved Successfully");
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.success("Data Saved Successfully"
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

            },

            removeValueState: function () {
                var fieldsId = ["idRevAppDate", "idAppRecvDate", "idAppAuth", "idRevNoteDate",
                    "idAppAuthDeci", "idInqNeeded", "idSSAApr", "idSentVDDate", "idAppRVIG", "idFARDate",
                    // "idRemarks3", "idI", "idRemarks", "idRevOrderDate", "idTypePunishment",
                    "idRemarks3", "idRevOrderDate", "idTypePunishment",
                    "idReconCallDate", "idRecAppDate", "idReconRecvDate", "idReconAuth", "idAppNoteDate",
                    "idBasis1", "idNoStages", "idNoYears1", "idNoMonths", "idGradeRed",
                    "idBasis", "idNoYears", "idSStages", "idNoY", "idNoMon", "idFAmount", "idFAmount1",
                    "idTimeline", "idNoYears4", "idNoMonths3", "idNoY", "idNoMon", "idFAmount", "idFAmount1",];

                for (var i = 0; i < fieldsId.length; i++) {
                    this.getView().byId(fieldsId[i]).setValueState("None");
                }
            },

            validateDateValue: function (oEvent) {

                var that = this;
                var mandFields = ["idRevCallDate", "idRevAppDate", "idAppRecvDate", "idRevNoteDate", "idSentVDDate", "idReceivedDate",
                    // "idResentDate", "idFARDate", "idI", "idIs", "idIss", "idIssue", "idReconCallDate",
                    "idResentDate", "idFARDate", "idReconCallDate",
                    "idRecAppDate", "idReconRecvDate", "idAppNoteDate", "idRevOrderDate"];
                var selectedId = oEvent.getSource().getId().split("--")[oEvent.getSource().getId().split("--").length - 1];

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


            onAfterRendering: function () {
                this.fnattachEvent();
                this.onRegexChange();
            },

            fnattachEvent: function () {

                // ["idRevCallDate", "idRevAppDate", "idAppRecvDate", "idRevNoteDate", "idReconCallDate", "idRecAppDate", "idReconRecvDate", "idAppNoteDate"].forEach(function (item, index) {
                ["idRevCallDate", "idRevAppDate", "idAppRecvDate", "idRevNoteDate"].forEach(function (item, index) {
                    that.getView().byId(item).attachBrowserEvent("keydown", function (e) {
                        if (e.keyCode !== 13 && e.keyCode !== 46 && e.keyCode !== 8) {
                            e.preventDefault();
                        }
                    });

                });
            },

            //Mouse scroll off for punishment list fields
            onRegexChange: function () {

                ["idNoYears", "idNoYears1", "idNoMonths", "idSStages", "idNoY", "idNoMon", "idNoYears4", "idNoMonths3"].forEach(function (item, index) {

                    that.getView().byId(item).attachBrowserEvent("mousewheel", function (oEvent) {

                        oEvent.preventDefault();

                    });
                });

            },

            onPressBack: function () {
                this.getOwnerComponent().getRouter().navTo("rsfOverview");
            },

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
            }
        });
    });
