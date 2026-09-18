sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/DateFormat",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */

    function (Controller, JSONModel, DateFormat, MessageBox, MessageToast, Dialog, Label, Text, TextArea, Button, MobileLibrary) {
        "use strict";

        var that, sPernr, sReqId, sOthersPernr, LocationFrom, LocationTo, AdvanceHeaderMDL, ExpenseMDL, AdvanceAmtMDL, NotificationMDL, AdvanceDetailsMDL, maxEligAmt, oServiceModel, oModel, excelContent, oModelData, successMsg, actionButtonId, maxSanctionAmt, tourtype;

        var commentsRequired, actionStatus, actionStatusText, commentsTitle;
        return Controller.extend("ztravelreq.controller.Advance", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('Advance').attachPatternMatched(this._onObjectMatched, this);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RequestView");
            },

            _onObjectMatched: function (oEvent) {
                that = this;

                AdvanceHeaderMDL = new JSONModel([]);
                that.getView().setModel(AdvanceHeaderMDL, "AdvanceHeaderMDL");

                AdvanceDetailsMDL = new JSONModel([]);
                that.getView().setModel(AdvanceDetailsMDL, "AdvanceDetailsMDL");

                ExpenseMDL = new JSONModel([]);
                that.getView().setModel(ExpenseMDL, "ExpenseMDL");

                AdvanceAmtMDL = new JSONModel([]);
                that.getView().setModel(AdvanceAmtMDL, "AdvanceAmtMDL");

                NotificationMDL = new JSONModel([]);
                that.getView().setModel(NotificationMDL, "NotificationMDL");

                that.Headerdata = [];

                sReqId = oEvent.getParameter('arguments').RequestId,
                    sPernr = oEvent.getParameter('arguments').PfNo;

                this.getView().byId("idExitFull").setVisible(false);

                var oBackEndModel = that.getOwnerComponent().getModel("AdvanceOdata");
                sap.ui.core.BusyIndicator.show();

                // Displaying Header details
                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',OtherPernr='')", {

                    success: (that._fGetAdvanceHeaderSuccess),
                    error: (that._fBackEndInvocationError)
                });

                oBackEndModel.read("/TourAdvanceSet(Reqid='" + sReqId + "',Pernr='" + sPernr + "')", {
                    urlParameters: {
                        "$expand": "TourExpenses/Attachments,Attachments"
                    },
                    success: (that._fGetAdvanceDetailsSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            _fGetAdvanceHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("AdvanceHeaderMDL").setData(oData);

                //Removing intial zeros from PF in Header 
                var HeaderPF = that.getView().getModel("AdvanceHeaderMDL").getProperty("/Pernr");
                // var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("AdvanceHeaderMDL").setProperty("/Pernr", HeaderPF);

            },

            _fGetAdvanceDetailsSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.Headerdata.push(oData);

                that.getView().getModel("AdvanceDetailsMDL").setData(oData);
                that.getView().getModel("ExpenseMDL").setData(oData.TourExpenses.results);

                if (oData.RaComments != "") {
                    that.getView().byId("idRAComments").setVisible(true);
                } else {
                    that.getView().byId("idRAComments").setVisible(false);
                }

                if (oData.SaComments != "") {
                    that.getView().byId("idSAComments").setVisible(true);
                } else {
                    that.getView().byId("idSAComments").setVisible(false);
                }


                if (that.getView().getModel("AdvanceDetailsMDL").getProperty("/Status") == "S" || that.getView().getModel("AdvanceDetailsMDL").getProperty("/Status") == "X") {
                    that.getView().byId("idBtnRecommend").setVisible(false);
                    that.getView().byId("idBtnSanction").setVisible(false);
                    that.getView().byId("idReturnBtn").setVisible(false);
                    that.getView().byId("idRejectBtn").setVisible(false);
                }
                else {
                    that.getView().byId("idBtnRecommend").setVisible(true);
                    that.getView().byId("idBtnSanction").setVisible(true);
                    that.getView().byId("idReturnBtn").setVisible(true);
                    that.getView().byId("idRejectBtn").setVisible(true);
                }

                if (that.getView().getModel("AdvanceDetailsMDL").getProperty("/Status") == "R") {
                    if (that.getView().getModel("AdvanceDetailsMDL").getProperty("/Pernr") == that.getView().getModel("AdvanceDetailsMDL").getProperty("/RaPernr")) {
                        that.getView().byId("idBtnRecommend").setVisible(false);
                        that.getView().byId("idBtnSanction").setVisible(false);
                        that.getView().byId("idReturnBtn").setVisible(false);
                        that.getView().byId("idRejectBtn").setVisible(false);
                    }
                    else {
                        that.getView().byId("idBtnRecommend").setVisible(true);
                        that.getView().byId("idBtnSanction").setVisible(true);
                        that.getView().byId("idReturnBtn").setVisible(true);
                        that.getView().byId("idRejectBtn").setVisible(true);
                    }
                    if (that.getView().getModel("AdvanceDetailsMDL").getProperty("/Pernr") == that.getView().getModel("AdvanceDetailsMDL").getProperty("/SaPernr")) {
                        that.getView().byId("idBtnRecommend").setVisible(false);
                        that.getView().byId("idBtnSanction").setVisible(false);
                        that.getView().byId("idReturnBtn").setVisible(false);
                        that.getView().byId("idRejectBtn").setVisible(false);
                    }
                    else {
                        that.getView().byId("idBtnRecommend").setVisible(true);
                        that.getView().byId("idBtnSanction").setVisible(true);
                        that.getView().byId("idReturnBtn").setVisible(true);
                        that.getView().byId("idRejectBtn").setVisible(true);
                    }
                }

                if (that.getView().getModel("AdvanceDetailsMDL").getProperty("/CurrentApprovalLevel") == that.getView().getModel("AdvanceDetailsMDL").getProperty("/TotalApprovalLevels")) {
                    that.getView().byId("idBtnRecommend").setVisible(false);
                }
                else {
                    that.getView().byId("idBtnSanction").setVisible(false);
                }

                tourtype = that.getView().getModel("AdvanceDetailsMDL").getProperty("/Kzrea");

                if (tourtype == "A" || tourtype == "E") {
                    that.getView().byId("idSubTourTypeText").setVisible(true);
                    that.getView().byId("idSubTourType").setVisible(true);
                }
                else {
                    that.getView().byId("idSubTourTypeText").setVisible(false);
                    that.getView().byId("idSubTourType").setVisible(false);
                }

                if (tourtype == "D") {
                    that.getView().byId("idDep").setVisible(true);
                    that.getView().byId("idDepID").setVisible(true);
                    that.getView().byId("idDepStDt").setVisible(true);
                    that.getView().byId("idDepDateFrom").setVisible(true);
                    // that.getView().byId("idDepTimeFrom").setVisible(true);
                    that.getView().byId("idDepEndDt").setVisible(true);
                    that.getView().byId("idDepDateTo").setVisible(true);
                    // that.getView().byId("idDepTimeTo").setVisible(true);
                }
                else {
                    that.getView().byId("idDep").setVisible(false);
                    that.getView().byId("idDepID").setVisible(false);
                    that.getView().byId("idDepStDt").setVisible(false);
                    that.getView().byId("idDepDateFrom").setVisible(false);
                    // that.getView().byId("idDepTimeFrom").setVisible(false);
                    that.getView().byId("idDepEndDt").setVisible(false);
                    that.getView().byId("idDepDateTo").setVisible(false);
                    // that.getView().byId("idDepTimeTo").setVisible(false);
                }
                // that.getAdvanceAmt();

                if (that.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedAdvncAmt") == "0.00" || that.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedAdvncAmt") == "0" ||
                    that.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedAdvncAmt") == "" || that.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedAdvncAmt") == undefined) {
                    //Sanction Amount calculation
                    var RequestedAdvncAmt = that.getView().getModel("AdvanceDetailsMDL").getProperty("/RequestedAdvncAmt");

                    //75% of Requested Advance amount is Sanction Amount
                    maxSanctionAmt = (Number(RequestedAdvncAmt) * 75) / 100;
                    that.getView().getModel("AdvanceDetailsMDL").setProperty("/SanctionedAdvncAmt", maxSanctionAmt);
                }

            },

            // getAdvanceAmt: function () {
            //     var oBackEndModel = that.getOwnerComponent().getModel("AdvanceOdata");
            //     sap.ui.core.BusyIndicator.show();

            //     var aFilters = [];
            //     aFilters.push(new sap.ui.model.Filter("Key", sap.ui.model.FilterOperator.EQ, sReqId));
            //     aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "Amount"));

            //     oBackEndModel.read("/ValueHelpSet()", {
            //         filters: aFilters,
            //         success: (that._fGetAdvanceAmtSuccess),
            //         error: (that._fBackEndInvocationError)
            //     });
            // },

            // _fGetAdvanceAmtSuccess: function (oData) {
            //     sap.ui.core.BusyIndicator.hide();
            //     that.Headerdata.push(oData);
            //     that.getView().getModel("AdvanceAmtMDL").setData(oData.results[0]);
            //     that.getView().getModel("AdvanceAmtMDL").updateBindings();

            //     // maxEligAmt = this.getView().getModel("AdvanceAmtMDL").getProperty("/MaxEligibleAdvncAmt");
            // },

            onChangeDist: function (oEvt) {
                var regex = /^[+-]?([0-9]+([.][0-9]*)?|[.][0-9]+)$/,
                    sVal = oEvt.getSource();
                var ApprxDist = this.getView().getModel("AdvanceDetailsMDL").getProperty("/ApproxDistance");
                if (regex.test(this.getView().getModel("AdvanceDetailsMDL").getProperty("/ApproxDistance")) &&
                    (ApprxDist && Number(ApprxDist) > 0)) {
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/ApproxDistanceVs", "None");
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/ApproxDistance", parseFloat(ApprxDist).toFixed(2));
                } else {
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/ApproxDistanceVs", "Error");
                    sap.m.MessageBox.warning("Please enter valid Approximate Distance", {
                        title: "Error",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                sVal.setValue('');
                            }
                        }
                    });
                }
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                that.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                that.getView().byId("idFull").setVisible(false);
                that.getView().byId("idExitFull").setVisible(true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                that.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                that.getView().byId("idFull").setVisible(true);
                that.getView().byId("idExitFull").setVisible(false);
            },

            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("ExpenseMDL").getObject();
                window.open(obj.URI);
            },

            onPressInfo: function (oEvent) {
                if (!this._idOpenDialogNotification) {
                    this._idOpenDialogNotification = sap.ui.xmlfragment("Notification",
                        "ztrmappr.Fragment.Notification", this);
                    this.getView().addDependent(this._idOpenDialogNotification);
                }
                this._idOpenDialogNotification.open();

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Key", sap.ui.model.FilterOperator.EQ, sReqId));
                aFilters.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "Notification"));

                var oBackEndModel = that.getOwnerComponent().getModel("AdvanceOdata");
                sap.ui.core.BusyIndicator.show();

                // Displaying Header details
                oBackEndModel.read("/ValueHelpSet()", {
                    filters: aFilters,
                    success: (that._fGetAdvanceInfoSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            _fGetAdvanceInfoSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("NotificationMDL").setData(oData.results);
                that.getView().getModel("NotificationMDL").updateBindings();
            },

            OnPressCancelInfo: function () {
                this._idOpenDialogNotification.close();
            },

            onAttachmentItemOpenAdvance: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AdvanceDetailsMDL").getObject();
                if (obj.__metadata) {
                    var Media = obj.__metadata.media_src;
                    var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                    window.open(sMedia);
                } else {
                    const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                    const url = URL.createObjectURL(blob);
                    window.open(url);
                }
            },

            onvalidate: function () {
                var ValidateFlag = false;

                // if (this.getView().getModel("AdvanceAmtMDL").getProperty("/SanctionedAdvncAmt") > this.getView().getModel("AdvanceAmtMDL").getProperty("/MaxEligibleAdvncAmt")) {
                //     ValidateFlag = true;
                //     this.getView().getModel("AdvanceAmtMDL").setProperty("/SanctionedAdvncAmtVs", "Error");
                //     var msg = "Sanctioned Amount cannot be greater than 75% of either Eligible Amount or Total Advance Amount or whichever is less";
                //     sap.m.MessageBox.error(msg, {
                //         title: "Error"
                //     });
                //     return false;
                // }
                if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedAdvncAmt") > maxSanctionAmt) {
                    ValidateFlag = true;
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/SanctionedAdvncAmt", "");
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/SanctionedAdvncAmtVs", "Error");
                    var msg = "Sanctioned Amount cannot be greater than 75% of Total Advance Amount";
                    sap.m.MessageBox.error(msg, {
                        title: "Error"
                    });
                    return false;
                }
                else if (this.getView().getModel("AdvanceDetailsMDL").getProperty("/ApproxDistance") == "" || this.getView().getModel("AdvanceDetailsMDL").getProperty("/ApproxDistance") == "0") {
                    ValidateFlag = true;
                    this.getView().getModel("AdvanceDetailsMDL").setProperty("/ApproxDistanceVs", "Error");
                    var msg = "Please enter Valid Approximate Distance";
                    sap.m.MessageBox.error(msg, {
                        title: "Error"
                    });
                    return false;
                }
                else {
                    return true;
                }

                // this.getView().getModel("RequestDetailsMDL").setProperty("/ValidateFlag", ValidateFlag);
            },

            onPressRecommend: function () {
                if (this.onvalidate()) {
                    actionButtonId = "idBtnRecommend";
                    successMsg = "Request has been Recommended";
                    actionStatus = "A";
                    actionStatusText = "Recommend";
                    commentsRequired = false;
                    commentsTitle = "Recommend Tour Request";
                    that.onAtionCommentBox();
                }
            },


            onPressSanction: function () {
                if (this.onvalidate()) {
                    actionButtonId = "idBtnSanction";
                    successMsg = "Request has been Sanctioned";
                    actionStatus = "A";
                    actionStatusText = "Sanction";
                    commentsRequired = false;
                    commentsTitle = "Sanction Tour Request";
                    that.onAtionCommentBox();
                }
            },

            onPressReturnBack: function () {
                if (this.onvalidate()) {
                    actionButtonId = "idReturnBtn";
                    successMsg = "Request has been Returned Back";
                    actionStatus = "B";
                    actionStatusText = "Return Back";
                    commentsRequired = true;
                    commentsTitle = "Return Tour Request";
                    that.onAtionCommentBox();
                }
            },

            onPressReject: function () {
                if (this.onvalidate()) {
                    actionButtonId = "idRejectBtn";
                    successMsg = "Request has been Rejected";
                    actionStatus = "X";
                    actionStatusText = "Reject";
                    commentsRequired = true;
                    commentsTitle = "Reject Tour Request";
                    that.onAtionCommentBox();
                }
            },

            onAtionCommentBox: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: commentsTitle,
                    type: 'Message',
                    content: [
                        new Label({
                            text: commentsTitle,
                            labelFor: 'RecommendDialogTextarea'
                        }),
                        new TextArea('RecommendDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add Comments',
                            maxLength: 250,
                            showExceededText: false,
                            required: commentsRequired
                        })
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Accept,
                        text: actionStatusText,
                        press: function () {
                            self._sAprComments = sap.ui.getCore().byId('RecommendDialogTextarea').getValue();
                            oDialog.close();
                            self.onUpdatecall(actionStatus, self._sAprComments);
                        }
                    }),
                    endButton: new Button({
                        text: 'Cancel',
                        press: function () {
                            oDialog.close();
                        }
                    }),
                    afterClose: function () {
                        oDialog.destroy();
                    }
                });
                oDialog.open();
            },

            onUpdatecall: function (status, comments) {

                sap.ui.core.BusyIndicator.show(0);

                that.getView().byId(actionButtonId).setEnabled(false);
                var oAdvanceData = {};

                //Header Data
                oAdvanceData.Reqid = this.Headerdata[0].Reqid;
                oAdvanceData.Pernr = this.Headerdata[0].Pernr;
                oAdvanceData.ReqType = this.Headerdata[0].ReqType;
                oAdvanceData.Erdat = this.Headerdata[0].Erdat;
                oAdvanceData.Status = status;
                oAdvanceData.StatusText = this.Headerdata[0].StatusText;
                oAdvanceData.Kzrea = this.Headerdata[0].Kzrea;
                oAdvanceData.Retxt = this.Headerdata[0].Retxt;
                oAdvanceData.Subty = this.Headerdata[0].Subty;
                oAdvanceData.Stext = this.Headerdata[0].Stext;
                oAdvanceData.FromLocation = this.Headerdata[0].FromLocation;
                oAdvanceData.ToLocation = this.Headerdata[0].ToLocation;
                oAdvanceData.StartDate = this.Headerdata[0].StartDate;
                oAdvanceData.StartTime = this.Headerdata[0].StartTime;
                oAdvanceData.EndDate = this.Headerdata[0].EndDate;
                oAdvanceData.EndTime = this.Headerdata[0].EndTime;
                oAdvanceData.ApproxDistance = this.getView().getModel("AdvanceDetailsMDL").getProperty("/ApproxDistance");
                oAdvanceData.ReqComments = this.Headerdata[0].ReqComments;
                oAdvanceData.OfficeResumeDate = this.Headerdata[0].OfficeResumeDate;
                oAdvanceData.RaPernr = this.Headerdata[0].RaPernr;
                oAdvanceData.RaName = this.Headerdata[0].RaName;
                oAdvanceData.RaComments = this.Headerdata[0].RaComments;
                oAdvanceData.SaPernr = this.Headerdata[0].SaPernr;
                oAdvanceData.SaName = this.Headerdata[0].SaName;
                oAdvanceData.SaComments = comments;
                oAdvanceData.Edited = this.Headerdata[0].Edited;
                oAdvanceData.SanctionedAdvncAmt = this.getView().getModel("AdvanceDetailsMDL").getProperty("/SanctionedAdvncAmt").toString();
                oAdvanceData.DepReqid = this.Headerdata[0].DepReqid;
                oAdvanceData.DepStartDate = this.Headerdata[0].DepStartDate;
                oAdvanceData.DepEndDate = this.Headerdata[0].DepEndDate;

                var oBackEndModel = this.getOwnerComponent().getModel("AdvanceOdata");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/TourAdvanceSet(Reqid='" + this.Headerdata[0].Reqid + "',Pernr='" + this.Headerdata[0].Pernr + "')", oAdvanceData, {
                    success: jQuery.proxy(this._fupdateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError1, this)
                });


            },

            _fupdateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                sap.m.MessageBox.success(successMsg, {
                    title: "Information",
                    actions: [MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.getOwnerComponent().getRouter().navTo("RequestView");
                        }
                    }
                });
            },

            _fBackEndInvocationError1: function (oData, response) {
                that.getView().byId(actionButtonId).setEnabled(true);
                sap.ui.core.BusyIndicator.hide();
                sap.m.MessageToast.show("Error");
                var sMsg;
                if (JSON.parse(oData.responseText)) {
                    // sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                    sMsg = JSON.parse(oData.responseText).error.message.value;
                } else {
                    sMsg = oData.responseText;
                }

                sap.m.MessageBox.error(sMsg, {
                    title: "Error",
                    actions: [MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.getOwnerComponent().getRouter().navTo("RequestView");
                        }
                    }
                });
            }
        });
    });