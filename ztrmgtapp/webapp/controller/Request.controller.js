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

        var that, sPernr, sReqId, sOthersPernr, LocationFrom, LocationTo, RequestHeaderMDL, LocationMDL, TourTypeMDL, RequestDetailsMDL, AttachModel, oServiceModel, oModel, excelContent, oModelData, tourtype;

        return Controller.extend("ztravelreq.controller.Request", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('Request').attachPatternMatched(this._onObjectMatched, this);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("RequestView");
            },

            _onObjectMatched: function (oEvent) {
                that = this;

                RequestHeaderMDL = new JSONModel([]);
                this.getView().setModel(RequestHeaderMDL, "RequestHeaderMDL");

                RequestDetailsMDL = new JSONModel([]);
                this.getView().setModel(RequestDetailsMDL, "RequestDetailsMDL");

                var AttachModel = new sap.ui.model.json.JSONModel([]);
                AttachModel.setData([]);
                this.Headerdata = [];
                this.getView().setModel(AttachModel, "AttachModel");

                this.Headerdata = [];

                var sReqId = oEvent.getParameter('arguments').RequestId,
                    sPernr = oEvent.getParameter('arguments').PfNo;

                var oBackEndModel = this.getOwnerComponent().getModel("RequestOdata");
                sap.ui.core.BusyIndicator.show();

                this.getView().byId("idExitFull").setVisible(false);

                // Displaying Header details
                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',OtherPernr='')", {

                    success: (that._fGetRequestHeaderSuccess),
                    error: (that._fBackEndInvocationError)
                });

                oBackEndModel.read("/TourRequestSet(Reqid='" + sReqId + "',Pernr='" + sPernr + "')", {
                    urlParameters: {
                        "$expand": "Attachment"
                    },
                    success: (that._fGetRequestDetailsSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            _fGetRequestHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("RequestHeaderMDL").setData(oData);

                //Removing intial zeros from PF in Header 
                var HeaderPF = that.getView().getModel("RequestHeaderMDL").getProperty("/Pernr");
                // var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("RequestHeaderMDL").setProperty("/Pernr", HeaderPF);
            },

            _fGetRequestDetailsSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("RequestDetailsMDL").setData(oData);

                that.Headerdata.push(oData);

                that.getView().getModel("AttachModel").setData(oData.Attachment.results);
                that.getView().getModel("AttachModel").updateBindings();

                var currApprLvl = that.getView().getModel("RequestDetailsMDL").getProperty("/CurrentApprovalLevel");
                var totApprLvl = that.getView().getModel("RequestDetailsMDL").getProperty("/TotalApprovalLevels");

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
                
                if (that.getView().getModel("RequestDetailsMDL").getProperty("/Status") == "S" || that.getView().getModel("RequestDetailsMDL").getProperty("/Status") == "X") {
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

                if (that.getView().getModel("RequestDetailsMDL").getProperty("/Status") == "R") {
                    if (that.getView().getModel("RequestDetailsMDL").getProperty("/Pernr") == that.getView().getModel("RequestDetailsMDL").getProperty("/RaPernr")) {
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
                    if (that.getView().getModel("RequestDetailsMDL").getProperty("/Pernr") == that.getView().getModel("RequestDetailsMDL").getProperty("/SaPernr")) {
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

                if (currApprLvl == totApprLvl) {
                    that.getView().byId("idBtnRecommend").setVisible(false);
                }
                else {
                    that.getView().byId("idBtnSanction").setVisible(false);
                }

                tourtype = that.getView().getModel("RequestDetailsMDL").getProperty("/Kzrea");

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

                // that.getlocation();
            },

            // getlocation: function () {

            //     var FromLoc = that.getView().getModel("RequestDetailsMDL").getProperty("/FromLocation");
            //     if(FromLoc == "Others" || FromLoc == "OTHERS"){
            //         this.getView().byId("idFromOtherLocation").setVisible(true);
            //     }

            //     var ToLoc = that.getView().getModel("RequestDetailsMDL").getProperty("/ToLocation");
            //     if(ToLoc == "Others" || ToLoc == "OTHERS"){
            //         this.getView().byId("idToOtherLocation").setVisible(true);
            //     }

            // },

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

            //Attachment
            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                window.open(obj.URI);
            },

            onvalidate: function () {
                var ValidateFlag = false;
                if (this.getView().getModel("RequestDetailsMDL").getProperty("/ApproxDistance")) {
                    this.getView().getModel("RequestDetailsMDL").setProperty("/ApproxDistanceVs", "None");
                    return true;
                } else {
                    ValidateFlag = true;
                    this.getView().getModel("RequestDetailsMDL").setProperty("/ApproxDistanceVs", "Error");
                    var msg = "Approximate Distance cannot be Zero";
                    sap.m.MessageBox.error(msg, {
                        title: "Error"
                    });
                    return false;
                }
                // this.getView().getModel("RequestDetailsMDL").setProperty("/ValidateFlag", ValidateFlag);
            },

            //Approve Button
            onPressRecommend: function () {
                if (this.onvalidate()) {
                    var self = this;
                    var oView = self.getView();
                    var oDialog = new Dialog({
                        title: 'Recommend Tour Request',
                        type: 'Message',
                        content: [
                            new Label({
                                text: 'Recommend Tour Request',
                                labelFor: 'RecommendDialogTextarea'
                            }),
                            new TextArea('RecommendDialogTextarea', {
                                width: '100%',
                                placeholder: 'Add Comments',
                                maxLength: 250,
                                showExceededText: true
                            })
                        ],
                        beginButton: new Button({
                            type: MobileLibrary.ButtonType.Accept,
                            text: 'Recommend',
                            press: function () {
                                self._sAprComments = sap.ui.getCore().byId('RecommendDialogTextarea').getValue();
                                oDialog.close();
                                self.onRecommendCall(self._sAprComments);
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
                }
            },

            //Approve post/update call
            onRecommendCall: function (Approvetxt) {
                this.getView().byId("idBtnRecommend").setEnabled(false);
                var oRequestData = {};

                //Header Data
                oRequestData.Reqid = this.Headerdata[0].Reqid;
                oRequestData.Pernr = this.Headerdata[0].Pernr;
                oRequestData.ReqType = this.Headerdata[0].ReqType;
                oRequestData.Erdat = this.Headerdata[0].Erdat;
                oRequestData.Status = "A";
                oRequestData.StatusText = this.Headerdata[0].StatusText;
                oRequestData.Kzrea = this.Headerdata[0].Kzrea;
                oRequestData.Retxt = this.Headerdata[0].Retxt;
                oRequestData.Subty = this.Headerdata[0].Subty;
                oRequestData.Stext = this.Headerdata[0].Stext;
                oRequestData.FromLocation = this.Headerdata[0].FromLocation;
                // oRequestData.OthersFromLoc = this.Headerdata[0].OthersFromLoc;
                oRequestData.ToLocation = this.Headerdata[0].ToLocation;
                // oRequestData.OthersToLoc = this.Headerdata[0].OthersToLoc;
                oRequestData.StartDate = this.Headerdata[0].StartDate;
                oRequestData.StartTime = this.Headerdata[0].StartTime;
                oRequestData.EndDate = this.Headerdata[0].EndDate;
                oRequestData.EndTime = this.Headerdata[0].EndTime;
                oRequestData.ApproxDistance = this.getView().getModel("RequestDetailsMDL").getProperty("/ApproxDistance");
                oRequestData.ReqComments = this.Headerdata[0].ReqComments;
                oRequestData.OfficeResumeDate = this.Headerdata[0].OfficeResumeDate;
                oRequestData.RaPernr = this.Headerdata[0].RaPernr;
                oRequestData.RaName = this.Headerdata[0].RaName;
                oRequestData.RaComments = this.Headerdata[0].RaComments;
                oRequestData.SaPernr = this.Headerdata[0].SaPernr;
                oRequestData.SaName = this.Headerdata[0].SaName;
                oRequestData.SaComments = Approvetxt;
                oRequestData.Edited = this.Headerdata[0].Edited;
                oRequestData.DepReqid = this.Headerdata[0].DepReqid;
                oRequestData.DepStartDate = this.Headerdata[0].DepStartDate;
                oRequestData.DepEndDate = this.Headerdata[0].DepEndDate;

                var oBackEndModel = this.getOwnerComponent().getModel("RequestOdata");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/TourRequestSet(Reqid='" + this.Headerdata[0].Reqid + "',Pernr='" + this.Headerdata[0].Pernr + "')", oRequestData, {
                    success: jQuery.proxy(this._fRecommendSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError1, this)
                });

            },

            _fRecommendSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "204") {
                    that.getView().byId("idBtnRecommend").setEnabled(true);
                    sap.m.MessageBox.success("Request has been Recommended", {
                        title: "Success",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getOwnerComponent().getRouter().navTo("RequestView");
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

            onPressSanction: function () {
                if (this.onvalidate()) {
                    var self = this;
                    var oView = self.getView();
                    var oDialog = new Dialog({
                        title: 'Sanction Tour Request',
                        type: 'Message',
                        content: [
                            new Label({
                                text: 'Sanction Tour Request',
                                labelFor: 'SanctionDialogTextarea'
                            }),
                            new TextArea('SanctionDialogTextarea', {
                                width: '100%',
                                placeholder: 'Add Comments',
                                maxLength: 250,
                                showExceededText: true
                            })
                        ],
                        beginButton: new Button({
                            type: MobileLibrary.ButtonType.Accept,
                            text: 'Sanction',
                            press: function () {
                                self._sAprComments = sap.ui.getCore().byId('SanctionDialogTextarea').getValue();
                                oDialog.close();
                                self.onSanctionCall(self._sAprComments);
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
                }
            },

            //Approve post/update call
            onSanctionCall: function (Approvetxt) {
                this.getView().byId("idBtnSanction").setEnabled(false);
                var oRequestData = {};

                //Header Data
                oRequestData.Reqid = this.Headerdata[0].Reqid;
                oRequestData.Pernr = this.Headerdata[0].Pernr;
                oRequestData.ReqType = this.Headerdata[0].ReqType;
                oRequestData.Erdat = this.Headerdata[0].Erdat;
                oRequestData.Status = "A";
                oRequestData.StatusText = this.Headerdata[0].StatusText;
                oRequestData.Kzrea = this.Headerdata[0].Kzrea;
                oRequestData.Retxt = this.Headerdata[0].Retxt;
                oRequestData.Subty = this.Headerdata[0].Subty;
                oRequestData.Stext = this.Headerdata[0].Stext;
                oRequestData.FromLocation = this.Headerdata[0].FromLocation;
                // oRequestData.OthersFromLoc = this.Headerdata[0].OthersFromLoc;
                oRequestData.ToLocation = this.Headerdata[0].ToLocation;
                // oRequestData.OthersToLoc = this.Headerdata[0].OthersToLoc;
                oRequestData.StartDate = this.Headerdata[0].StartDate;
                oRequestData.StartTime = this.Headerdata[0].StartTime;
                oRequestData.EndDate = this.Headerdata[0].EndDate;
                oRequestData.EndTime = this.Headerdata[0].EndTime;
                oRequestData.ApproxDistance = this.getView().getModel("RequestDetailsMDL").getProperty("/ApproxDistance");
                oRequestData.ReqComments = this.Headerdata[0].ReqComments;
                oRequestData.OfficeResumeDate = this.Headerdata[0].OfficeResumeDate;
                oRequestData.RaPernr = this.Headerdata[0].RaPernr;
                oRequestData.RaName = this.Headerdata[0].RaName;
                oRequestData.RaComments = this.Headerdata[0].RaComments;
                oRequestData.SaPernr = this.Headerdata[0].SaPernr;
                oRequestData.SaName = this.Headerdata[0].SaName;
                oRequestData.SaComments = Approvetxt;
                oRequestData.Edited = this.Headerdata[0].Edited;
                oRequestData.DepReqid = this.Headerdata[0].DepReqid;
                oRequestData.DepStartDate = this.Headerdata[0].DepStartDate;
                oRequestData.DepEndDate = this.Headerdata[0].DepEndDate;

                var oBackEndModel = this.getOwnerComponent().getModel("RequestOdata");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/TourRequestSet(Reqid='" + this.Headerdata[0].Reqid + "',Pernr='" + this.Headerdata[0].Pernr + "')", oRequestData, {
                    success: jQuery.proxy(this._fSanctionSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError1, this)
                });

            },

            _fSanctionSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "204") {
                    that.getView().byId("idBtnSanction").setEnabled(true);
                    sap.m.MessageBox.success("Request has been Sanctioned", {
                        title: "Success",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getOwnerComponent().getRouter().navTo("RequestView");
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

            _fBackEndInvocationError1: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().byId("idBtnApprove").setEnabled(true);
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

            },

            onPressReturnBack: function () {
                if (this.onvalidate()) {
                    var self = this;
                    var oView = self.getView();
                    var oDialog = new Dialog({
                        title: 'Return Tour Request',
                        type: 'Message',
                        content: [
                            new Label({
                                text: 'Return Tour Request',
                                labelFor: 'returnDialogTextarea',
                                required: true
                            }),
                            new TextArea('returnDialogTextarea', {
                                width: '100%',
                                placeholder: 'Add Comments',
                                maxLength: 250,
                                showExceededText: true,
                                required: true
                            })
                        ],
                        beginButton: new Button({
                            type: MobileLibrary.ButtonType.Reject,
                            text: 'Return Back',
                            press: function () {
                                self._sAprComments = sap.ui.getCore().byId('returnDialogTextarea').getValue();

                                if (self._sAprComments.trim() === "") {
                                    sap.ui.getCore().byId('returnDialogTextarea').setValueState("Error");
                                } else {
                                    sap.ui.getCore().byId('returnDialogTextarea').setValueState("None");
                                    oDialog.close();
                                    self.onPressReturnBackcall(self._sAprComments);
                                }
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
                }
            },

            onPressReturnBackcall: function (rejecttxt) {
                var oRequest_RBData = {};

                //Header Data
                oRequest_RBData.Reqid = this.Headerdata[0].Reqid;
                oRequest_RBData.Pernr = this.Headerdata[0].Pernr;
                oRequest_RBData.ReqType = this.Headerdata[0].ReqType;
                oRequest_RBData.Erdat = this.Headerdata[0].Erdat;
                oRequest_RBData.Status = "B";
                oRequest_RBData.StatusText = this.Headerdata[0].StatusText;
                oRequest_RBData.Kzrea = this.Headerdata[0].Kzrea;
                oRequest_RBData.Retxt = this.Headerdata[0].Retxt;
                oRequest_RBData.Subty = this.Headerdata[0].Subty;
                oRequest_RBData.Stext = this.Headerdata[0].Stext;
                oRequest_RBData.FromLocation = this.Headerdata[0].FromLocation;
                // oRequest_RejData.OthersFromLoc = this.Headerdata[0].OthersFromLoc;
                oRequest_RBData.ToLocation = this.Headerdata[0].ToLocation;
                // oRequest_RejData.OthersToLoc = this.Headerdata[0].OthersToLoc;
                oRequest_RBData.StartDate = this.Headerdata[0].StartDate;
                oRequest_RBData.StartTime = this.Headerdata[0].StartTime;
                oRequest_RBData.EndDate = this.Headerdata[0].EndDate;
                oRequest_RBData.EndTime = this.Headerdata[0].EndTime;
                oRequest_RBData.ApproxDistance = this.getView().getModel("RequestDetailsMDL").getProperty("/ApproxDistance");
                oRequest_RBData.ReqComments = this.Headerdata[0].ReqComments;
                oRequest_RBData.OfficeResumeDate = this.Headerdata[0].OfficeResumeDate;
                oRequest_RBData.RaPernr = this.Headerdata[0].RaPernr;
                oRequest_RBData.RaName = this.Headerdata[0].RaName;
                oRequest_RBData.RaComments = this.Headerdata[0].RaComments;
                oRequest_RBData.SaPernr = this.Headerdata[0].SaPernr;
                oRequest_RBData.SaName = this.Headerdata[0].SaName;
                oRequest_RBData.SaComments = rejecttxt;
                oRequest_RBData.Edited = this.Headerdata[0].Edited;
                oRequest_RBData.DepReqid = this.Headerdata[0].DepReqid;
                oRequest_RBData.DepStartDate = this.Headerdata[0].DepStartDate;
                oRequest_RBData.DepEndDate = this.Headerdata[0].DepEndDate;

                var oBackEndModel = this.getOwnerComponent().getModel("RequestOdata");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/TourRequestSet(Reqid='" + this.Headerdata[0].Reqid + "',Pernr='" + this.Headerdata[0].Pernr + "')", oRequest_RBData, {
                    success: jQuery.proxy(this._fupdateRBSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError1, this)
                });

            },

            _fupdateRBSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                sap.m.MessageBox.success("Request has been Returned Back", {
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

            //Reject Button
            onPressReject: function () {
                if (this.onvalidate()) {
                    var self = this;
                    var oView = self.getView();
                    var oDialog = new Dialog({
                        title: 'Reject Tour Request',
                        type: 'Message',
                        content: [
                            new Label({
                                text: 'Reject Tour Request',
                                labelFor: 'rejectDialogTextarea',
                                required: true
                            }),
                            new TextArea('rejectDialogTextarea', {
                                width: '100%',
                                placeholder: 'Add Comments',
                                maxLength: 250,
                                showExceededText: true,
                                required: true
                            })
                        ],
                        beginButton: new Button({
                            type: MobileLibrary.ButtonType.Reject,
                            text: 'Reject',
                            press: function () {
                                self._sAprComments = sap.ui.getCore().byId('rejectDialogTextarea').getValue();

                                if (self._sAprComments.trim() === "") {
                                    sap.ui.getCore().byId('rejectDialogTextarea').setValueState("Error");
                                } else {
                                    sap.ui.getCore().byId('rejectDialogTextarea').setValueState("None");
                                    oDialog.close();
                                    self.onPressRejectcall(self._sAprComments);
                                }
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
                }
            },

            onPressRejectcall: function (rejecttxt) {
                var oRequest_RejData = {};

                //Header Data
                oRequest_RejData.Reqid = this.Headerdata[0].Reqid;
                oRequest_RejData.Pernr = this.Headerdata[0].Pernr;
                oRequest_RejData.ReqType = this.Headerdata[0].ReqType;
                oRequest_RejData.Erdat = this.Headerdata[0].Erdat;
                oRequest_RejData.Status = "X";
                oRequest_RejData.StatusText = this.Headerdata[0].StatusText;
                oRequest_RejData.Kzrea = this.Headerdata[0].Kzrea;
                oRequest_RejData.Retxt = this.Headerdata[0].Retxt;
                oRequest_RejData.Subty = this.Headerdata[0].Subty;
                oRequest_RejData.Stext = this.Headerdata[0].Stext;
                oRequest_RejData.FromLocation = this.Headerdata[0].FromLocation;
                // oRequest_RejData.OthersFromLoc = this.Headerdata[0].OthersFromLoc;
                oRequest_RejData.ToLocation = this.Headerdata[0].ToLocation;
                // oRequest_RejData.OthersToLoc = this.Headerdata[0].OthersToLoc;
                oRequest_RejData.StartDate = this.Headerdata[0].StartDate;
                oRequest_RejData.StartTime = this.Headerdata[0].StartTime;
                oRequest_RejData.EndDate = this.Headerdata[0].EndDate;
                oRequest_RejData.EndTime = this.Headerdata[0].EndTime;
                oRequest_RejData.ApproxDistance = this.getView().getModel("RequestDetailsMDL").getProperty("/ApproxDistance");
                oRequest_RejData.ReqComments = this.Headerdata[0].ReqComments;
                oRequest_RejData.OfficeResumeDate = this.Headerdata[0].OfficeResumeDate;
                oRequest_RejData.RaPernr = this.Headerdata[0].RaPernr;
                oRequest_RejData.RaName = this.Headerdata[0].RaName;
                oRequest_RejData.RaComments = this.Headerdata[0].RaComments;
                oRequest_RejData.SaPernr = this.Headerdata[0].SaPernr;
                oRequest_RejData.SaName = this.Headerdata[0].SaName;
                oRequest_RejData.SaComments = rejecttxt;
                oRequest_RejData.Edited = this.Headerdata[0].Edited;
                oRequest_RejData.DepReqid = this.Headerdata[0].DepReqid;
                oRequest_RejData.DepStartDate = this.Headerdata[0].DepStartDate;
                oRequest_RejData.DepEndDate = this.Headerdata[0].DepEndDate;

                var oBackEndModel = this.getOwnerComponent().getModel("RequestOdata");
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.update(
                    "/TourRequestSet(Reqid='" + this.Headerdata[0].Reqid + "',Pernr='" + this.Headerdata[0].Pernr + "')", oRequest_RejData, {
                    success: jQuery.proxy(this._fupdateRejSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError1, this)
                });

            },

            _fupdateRejSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                sap.m.MessageBox.success("Request has been Rejected", {
                    title: "Information",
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
