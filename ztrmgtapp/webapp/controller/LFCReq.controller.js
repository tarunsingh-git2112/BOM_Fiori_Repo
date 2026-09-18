sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/DateFormat",
    "sap/ui/core/format/NumberFormat",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/Dialog",
    "sap/m/DialogType",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, DateFormat, NumberFormat, MessageBox, MessageToast, Dialog, DialogType, Label, Text, TextArea, Button, MobileLibrary) {
        "use strict";

        var that, localMDL, sPernr, LfcCurStartDat, LfcCurEndDat, LocationFrom, LocationTo, RequestHeaderMDL, LocationMDL, TourTypeMDL, RequestDetailsMDL, AttachModel, oServiceModel, oModel, excelContent, oModelData;

        return Controller.extend("ztravelreq.controller.LFCReq", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('LFCReq').attachPatternMatched(this._onObjectMatched, this);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("LfcLtc");
            },

            _onObjectMatched: function (oEvent) {
                that = this;

                var oModelReqTable = new JSONModel();
                oModelReqTable.setSizeLimit(500);
                this.getView().setModel(oModelReqTable, "oModelReqTable");

                this.PfcMDL = {
                    Particulars: [],
                    Copassenger: [],
                    Dep: [],
                    DateHelp: []

                };

                var oModel = new JSONModel(this.PfcMDL);
                oModel.setSizeLimit(4000);
                this.getView().setModel(oModel, "oModel");

                localMDL = new JSONModel(localMDL);
                this.getView().setModel(localMDL, "localMDL");

                this.PfcMDL.Particulars.push({
                    particulars: "LTC / LFC Current Block",
                    startDate: "",
                    endDate: "",
                    //  valueState:"Success",
                    editSt: false,
                    editEn: false,
                    visibleSt: true
                });
                this.PfcMDL.Particulars.push({
                    particulars: "Last Availed Block",
                    startDate: "",
                    endDate: "",
                    // valueState:"Success",
                    editSt: false,
                    editEn: false,
                    visibleSt: true
                });
                this.PfcMDL.Particulars.push({
                    particulars: "Current Block Applied",
                    startDate: "",
                    endDate: "",
                    //  valueState:"Success",
                    editSt: false,
                    editEn: false,
                    visibleSt: true
                });
                this.PfcMDL.Particulars.push({
                    particulars: "Extension for Current Block",
                    startDate: "",
                    endDate: "",
                    //valueState:"Success",
                    editSt: false,
                    editEn: false,
                    visibleSt: false
                });

                var sReqId = oEvent.getParameter('arguments').RequestId;
                sPernr = oEvent.getParameter('arguments').PfNo;

                var oBackEndModel = this.getOwnerComponent().getModel("TravelApprService");
                sap.ui.core.BusyIndicator.show();

                this.getView().byId("idExitFull").setVisible(false);

                oBackEndModel.read("/RequestSet(Pernr='" + sPernr + "',Reqid='" + sReqId + "',RequType='N')", {
                    urlParameters: {
                        "$expand": "RequestToDependent,RequestToAttachment,RequestToHeader"
                    },
                    success: (that._fGetReqReqDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                this.getOwnerComponent().getModel("PfcPtcRequest").read("/DateHelpSet", {
                    filters: aFilters,
                    success: (that._fGetReqDateHelpSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            _fGetReqDateHelpSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.PfcMDL.DateHelp = oData.results;
                that.getView().getModel("oModel").refresh();
            },

            _fGetReqReqDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var i, j, DepDet = {};

                that.SelReqData = oData;
                that.getView().getModel("oModelReqTable").setData(oData);

                if (oData.Approver1Comments != "") {
                    that.getView().byId("ApprCommentId").setVisible(true);
                } else {
                    that.getView().byId("ApprCommentId").setVisible(false);
                }

                if (oData.Approver2Comments != "") {
                    that.getView().byId("ApprCommentId2").setVisible(true);
                } else {
                    that.getView().byId("ApprCommentId2").setVisible(false);
                }

                if (oData.Approver3Comments != "") {
                    that.getView().byId("ApprCommentId3").setVisible(true);
                } else {
                    that.getView().byId("ApprCommentId3").setVisible(false);
                }

                if (oData.SpouseWorkBom != "" && oData.SpouseWorkBom != 0) {
                    that.getView().byId("idSlctSpouse").setValue("Yes");
                    that.getView().byId("idPrevLeav2").setValue(oData.SpouseWorkBom);

                } else {
                    that.getView().byId("idSlctSpouse").setValue("No");
                    that.getView().byId("idPrevLeav2").setVisible(false);
                }

                if (oData.ApplicationForCode == "0003") {
                    that.getView().byId("idReqAdv").setVisible(false);
                    that.getView().byId("idEstExp").setVisible(false);
                    that.getView().byId("idLastDestin").setVisible(false);
                    that.getView().byId("idSanctAdvAmt").setVisible(false);
                    that.getView().byId("idExtension").setVisible(false);
                    that.PfcMDL.Particulars[3].editEn = false;
                }
                else {
                    that.getView().byId("idReqAdv").setVisible(true);
                    that.getView().byId("idEstExp").setVisible(true);
                    that.getView().byId("idLastDestin").setVisible(true);
                    that.getView().byId("idSanctAdvAmt").setVisible(true);
                    that.getView().byId("idExtension").setVisible(true);
                    that.PfcMDL.Particulars[3].editEn = false;
                }

                var loginuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                loginuser = loginuser.substring(2);
                if (that.SelReqData.CurrentApproverLevel == "1" && loginuser == that.SelReqData.Approver1.substring(3,8)) {
                    that.getView().byId("idBtnRecom").setVisible(true);
                    that.getView().byId("idBtnReject").setVisible(true);
                    that.getView().byId("idBtnReturn").setVisible(true);
                    that.getView().byId("idBtnVerify").setVisible(false);
                    that.getView().byId("idBtnSanction").setVisible(false);
                } else if (that.SelReqData.CurrentApproverLevel == "2" && loginuser == that.SelReqData.Approver2.substring(3,8)) {
                    that.getView().byId("idBtnRecom").setVisible(false);
                    that.getView().byId("idBtnReject").setVisible(true);
                    that.getView().byId("idBtnReturn").setVisible(true);
                    that.getView().byId("idBtnVerify").setVisible(true);
                    that.getView().byId("idBtnSanction").setVisible(false);
                } else if (that.SelReqData.CurrentApproverLevel == "3" && loginuser == that.SelReqData.Approver3.substring(3,8)) {
                    that.getView().byId("idBtnRecom").setVisible(false);
                    that.getView().byId("idBtnReject").setVisible(true);
                    that.getView().byId("idBtnReturn").setVisible(true);
                    that.getView().byId("idBtnVerify").setVisible(false);
                    that.getView().byId("idBtnSanction").setVisible(true);
                } else {
                    that.getView().byId("idBtnRecom").setVisible(false);
                    that.getView().byId("idBtnVerify").setVisible(false);
                    that.getView().byId("idBtnSanction").setVisible(false);
                    that.getView().byId("idBtnReturn").setVisible(false);
                    that.getView().byId("idBtnReject").setVisible(false);
                    that.getView().byId("idSanctAdvAmt").setEditable(false);
                }

                if (oData.CurrentApproverLevel == "") {
                    that.getView().byId("idBtnRecom").setVisible(false);
                    that.getView().byId("idBtnVerify").setVisible(false);
                    that.getView().byId("idBtnSanction").setVisible(false);
                    that.getView().byId("idBtnReturn").setVisible(false);
                    that.getView().byId("idBtnReject").setVisible(false);
                    that.getView().byId("idSanctAdvAmt").setEditable(false);
                    // that.getView().byId("DP2").setEditable(false);
                }

                for (i = 0; i < that.PfcMDL.Particulars.length; i++) {

                    if (that.PfcMDL.Particulars[i].particulars == "LTC / LFC Current Block") {
                        that.PfcMDL.Particulars[i].startDate = oData.LfcCurStartDat;
                        LfcCurStartDat = oData.LfcCurStartDat;
                        that.PfcMDL.Particulars[i].endDate = oData.LfcCurEndDat;
                        LfcCurEndDat = oData.LfcCurEndDat;
                    } else if (that.PfcMDL.Particulars[i].particulars == "Last Availed Block") {
                        that.PfcMDL.Particulars[i].startDate = oData.LfcLastAvStDat;
                        that.PfcMDL.Particulars[i].endDate = oData.LfcLastAvEdDat;
                    } else if (that.PfcMDL.Particulars[i].particulars == "Current Block Applied") {
                        that.PfcMDL.Particulars[i].startDate = oData.CurApplStartDat;
                        that.PfcMDL.Particulars[i].endDate = oData.CurApplEndDat;
                    } else if (that.PfcMDL.Particulars[i].particulars == "Extension for Current Block") {
                        that.PfcMDL.Particulars[i].startDate = oData.ExtCurrAppBlStartD;
                        that.PfcMDL.Particulars[i].endDate = oData.ExtCurrAppBlEndD;
                        if (oData.InitialApprovalLevel == oData.CurrentApproverLevel) {
                            that.PfcMDL.Particulars[i].editEn = true;
                            if (oData.ExtCurrAppBlEndD == null) {
                                var date = new Date(oData.CurApplEndDat);
                                var mon = date.getMonth() + 3;
                                var mindate = new Date(date.getFullYear(), mon, date.getDate());
                                // that.PfcMDL.Particulars[i].endDate = mindate;
                                var maxdate = new Date(date.getFullYear(), mon, date.getDate());
                                that.getView().getModel("localMDL").setProperty("/minDate", mindate);
                                that.getView().getModel("localMDL").setProperty("/maxDate", maxdate);
                            }
                            else if (oData.ExtCurrAppBlEndD) {
                                var date = new Date(oData.ExtCurrAppBlEndD);
                                var mon = date.getMonth() + 3;
                                var mindate = new Date(date.getFullYear(), mon, date.getDate());
                                var maxdate = new Date(date.getFullYear(), mon, date.getDate());
                                that.getView().getModel("localMDL").setProperty("/minDate", mindate);
                                that.getView().getModel("localMDL").setProperty("/maxDate", maxdate);
                            }
                        }
                        //   that.PfcMDL.Particulars[i].valueState = "Error";
                    }
                }

                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "MM/dd/yyyy"
                });

                var date = oDateTimeInstance.format(oData.LfcCurEndDat);
                that.getView().byId("DP2").setMinDate(new Date(date));

                if (oData.RequestToHeader) {
                    if (oData.RequestToHeader.IsHandicapped == "X") {
                        that.getView().byId("idCoPssngr").setVisible(true);
                    } else {
                        that.getView().byId("idCoPssngr").setVisible(false);
                    }
                }

                for (var j = 0; j < oData.RequestToDependent.results.length; j++) {
                    if (oData.RequestToDependent.results[j].SrNo == 99) {
                        that.PfcMDL.Copassenger.push(oData.RequestToDependent.results[j]);
                    } else {
                        that.PfcMDL.Dep.push(oData.RequestToDependent.results[j]);
                    }
                }

                // for attachment details change on 23/05/2023
                for (j = 0; j < oData.RequestToAttachment.results.length; j++) {
                    if (oData.RequestToAttachment.results[j].SrNo == 0) {
                        that.PfcMDL.ReqAttach = {};
                        that.PfcMDL.ReqAttach.FileName = oData.RequestToAttachment.results[j].FileName;
                        that.PfcMDL.ReqAttach.MimeType = oData.RequestToAttachment.results[j].MimeType;
                        that.PfcMDL.ReqAttach.Value = oData.RequestToAttachment.results[j].Value;
                        that.PfcMDL.ReqAttach.URL = oData.RequestToAttachment.results[j].URL;
                    }
                    for (i = 0; i < oData.RequestToDependent.results.length; i++) {
                        if (oData.RequestToAttachment.results[j].SrNo == oData.RequestToDependent.results[i].SrNo) {
                            if (oData.RequestToDependent.results[i].SrNo == 99) {
                                that.PfcMDL.Copassenger[0].Attach = {};
                                that.PfcMDL.Copassenger[0].Attach.FileName = oData.RequestToAttachment.results[j].FileName;
                                that.PfcMDL.Copassenger[0].Attach.MimeType = oData.RequestToAttachment.results[j].MimeType;
                                that.PfcMDL.Copassenger[0].Attach.Value = oData.RequestToAttachment.results[j].Value;
                                that.PfcMDL.Copassenger[0].Attach.URL = oData.RequestToAttachment.results[j].URL;

                            } else {
                                that.PfcMDL.Dep[i].Attach = {};
                                that.PfcMDL.Dep[i].Attach.FileName = oData.RequestToAttachment.results[j].FileName;
                                that.PfcMDL.Dep[i].Attach.MimeType = oData.RequestToAttachment.results[j].MimeType;
                                that.PfcMDL.Dep[i].Attach.Value = oData.RequestToAttachment.results[j].Value;
                                that.PfcMDL.Dep[i].Attach.URL = oData.RequestToAttachment.results[j].URL;
                            }
                        }
                    }
                }

                that.getView().getModel("oModel").refresh();
            },

            onPressExtend: function (oEvent) {
                for (var i = 0; i < that.PfcMDL.Particulars.length; i++) {
                    if (that.PfcMDL.Particulars[i].particulars == "Extension for Current Block") {
                        var ExtCurrAppBlEndD = that.PfcMDL.Particulars[i].endDate;
                    }
                }

                var oBackEndModel = that.getOwnerComponent().getModel("TravelApprService");
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.callFunction("/ExtendCurrentBlock", {
                    urlParameters: {
                        Pernr: sPernr,
                        LfcCurStartDat: LfcCurStartDat,
                        LfcCurEndDat: LfcCurEndDat,
                        ExtCurrAppBlEndD: ExtCurrAppBlEndD
                    },
                    success: (that._fGetExtendSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetExtendSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                sap.m.MessageBox.success("Block has been extended successfully. Kindly Reject the request now.");
                that.getView().byId("idBtnRecom").setVisible(false);
                that.getView().byId("idBtnVerify").setVisible(false);
                that.getView().byId("idBtnSanction").setVisible(false);
                that.getView().byId("idBtnReturn").setVisible(false);
            },

            //  not in use
            onDownmloadReqAttch: function (oEvent) {
                var URL = "";
                for (var j = 0; j < that.SelReqData.RequestToAttachment.results.length; j++) {
                    if (that.SelReqData.RequestToAttachment.results[j].SrNo == 0) {
                        URL = that.SelReqData.RequestToAttachment.results[j].URL;
                    }
                }
                if (URL != "") {
                    window.open(URL);
                }
            },

            //  not in use
            onDownmloadDepAttch: function (oEvent) {
                var URL = oEvent.getSource().getBindingContext('oModel').getObject().URL;
                window.open(URL);
            },

            //  not in use
            onDownmloadCoppsnrAttch: function (oEvent) {
                var URL = oEvent.getSource().getBindingContext('oModel').getObject().URL;
                window.open(URL);
            },

            base64ToBlob: function (base64, type) {
                const binStr = atob(base64);
                const len = binStr.length;
                const arr = new Uint8Array(len);
                for (let i = 0; i < len; i++) {
                    arr[i] = binStr.charCodeAt(i);
                }
                return new Blob([arr], { type: type });
            },

            handleLinkDependentPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("oModel").getObject().Attach;
                // if (obj.URL) {
                //     window.open(URL);
                // } else {
                const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                const url = URL.createObjectURL(blob);
                window.open(url);
                // }
            },

            handleLinkCoPssngrPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("oModel").getObject().Attach;
                // if (obj.URL) {
                //     window.open(URL);
                // } else {
                const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                const url = URL.createObjectURL(blob);
                window.open(url);
                // }
            },

            handleLinkReqPress: function (oEvent) {
                var obj = oEvent.getSource().oPropagatedProperties.oModels.oModel.oData.ReqAttach;
                // if (obj.URL) {
                //     window.open(URL);
                // } else {
                const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                const url = URL.createObjectURL(blob);
                window.open(url);
                // }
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

            onChangeSancAmnt: function () {
                if (that.getView().byId("idSanctAdvAmt").getValue() == "") {
                    that.getView().byId("idSanctAdvAmt").setValueState("Error");

                } else {
                    that.getView().byId("idSanctAdvAmt").setValueState("Success");
                }

                var EstExpenseLfc = that.getView().getModel("oModelReqTable").getProperty("/EstExpenseLfc");
                // 75% of Estimated Expense amount or Required Amount whichever is lesser = Sanction Amount
                var max75EstExp = (Number(EstExpenseLfc) * 75) / 100;
                var ReqAdv = that.getView().getModel("oModelReqTable").getProperty("/ReqAdvanceLfc");
                var SanctionAmt;
                if (max75EstExp > Number(ReqAdv)) {
                    SanctionAmt = Number(ReqAdv);
                }
                else {
                    SanctionAmt = max75EstExp;
                }
                var ApprovedAdcAmt = that.getView().getModel("oModelReqTable").getProperty("/ApprovedAdcAmt");
                that.getView().getModel("oModelReqTable").setProperty("/ApprovedAdcAmt", parseFloat(ApprovedAdcAmt).toFixed(2));

                if (Number(ApprovedAdcAmt) > SanctionAmt) {
                    var msg = "Sanction Amount can not be greater than the 75% of estimated expense or total required advance amount whichever is minimum";
                    sap.m.MessageBox.error(msg, {
                        title: "Error"
                    });
                    that.getView().byId("idSanctAdvAmt").setValue("");
                    return false;
                }
                return true;
            },

            handleChangeDP2: function (evt) {
                // if (evt.getParameters().value == "") { 
                //     that.PfcMDL.Particulars[3].valueState = "Error";
                // }else{
                //     that.PfcMDL.Particulars[3].valueState = "Success";
                // }
            },

            onPressVerified: function () {
                if (that.getView().byId("idReqAdv").getValue() > "0.00") {
                    if (that.getView().byId("idSanctAdvAmt").getValue() == "" || that.getView().byId("idSanctAdvAmt").getValue() == 0) {
                        sap.m.MessageBox.error("Please fill Sanction Advanced Amount.");
                        that.getView().byId("idSanctAdvAmt").setValueState("Error");
                        return;
                    }
                    if (!that.onChangeSancAmnt()) {
                        return;
                    }
                }
                // if (that.PfcMDL.Particulars[3].endDate == "" || that.PfcMDL.Particulars[3].endDate == null) {
                //     sap.m.MessageBox.error("Please fill 'Extension of Current Applied Block' End Date.");
                //     that.PfcMDL.Particulars[3].valueState = "Error";
                //     return;
                // }
                // that.PfcMDL.Particulars[3].valueState = "Error";

                if (!this.oRejectDialog) {
                    this.oRejectDialog = new Dialog({
                        title: "Verify Request",
                        type: DialogType.Message,
                        content: [
                            new Label({
                                text: "Comments",
                                labelFor: "rejectionNote"
                            }),
                            new TextArea("rejectionNote", {
                                width: "100%",
                                placeholder: "Add note"
                            })
                        ],
                        beginButton: new Button({
                            type: sap.m.ButtonType.Emphasized,
                            text: "Verify",
                            press: function () {
                                sap.ui.core.BusyIndicator.show(0);
                                var sText = sap.ui.getCore().byId("rejectionNote").getValue();
                                var payload = that.SelReqData;
                                for (var i = 0; i < payload.RequestToDependent.results.length; i++) {
                                    delete payload.RequestToDependent.results[i].Attach;
                                }
                                payload.Status = "VERIFIED";
                                payload.Comments = sText;
                                payload.ApprovedAdcAmt = that.getView().byId("idSanctAdvAmt").getValue();
                                // payload.ExtCurrAppBlStartD = that.PfcMDL.Particulars[3].startDate;
                                // if(that.PfcMDL.Particulars[3].startDate != null){
                                //     payload.ExtCurrAppBlStartD.setDate(payload.ExtCurrAppBlStartD.getDate() + 1);                  
                                // }
                                payload.ExtCurrAppBlEndD = that.PfcMDL.Particulars[3].endDate;
                                if (that.PfcMDL.Particulars[3].endDate != null) {
                                    payload.ExtCurrAppBlEndD.setHours(12, 0, 0, 0);
                                }
                                if (that.SelReqData.CurrentApproverLevel == "1") {
                                    payload.Approver1Comments = sText;
                                }
                                if (that.SelReqData.CurrentApproverLevel == "2") {
                                    payload.Approver2Comments = sText;
                                }
                                if (that.SelReqData.CurrentApproverLevel == "3") {
                                    payload.Approver3Comments = sText;
                                }
                                // sap.ui.core.BusyIndicator.show();
                                that.getOwnerComponent().getModel("TravelApprService").create("/RequestSet", payload, {
                                    success: (that._fCreateReqReqDataSuccess),
                                    error: (that._fBackEndInvocationError1)
                                });

                                this.oRejectDialog.close();
                            }.bind(this)
                        }),
                        endButton: new Button({
                            text: "Cancel",
                            press: function () {
                                this.oRejectDialog.close();
                            }.bind(this)
                        })
                    });
                }
                this.oRejectDialog.open();
            },

            _fCreateReqReqDataSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                if (response.statusCode == "201") {
                    sap.m.MessageBox.success("Request has been Verified!", {
                        title: "Success",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getOwnerComponent().getRouter().navTo("LfcLtc");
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

            onPressReturn: function () {
                if (that.getView().byId("idReqAdv").getValue() > "0.00") {
                    if (that.getView().byId("idSanctAdvAmt").getValue() !== "" && that.getView().byId("idSanctAdvAmt").getValue() !== "0.00") {
                        sap.m.MessageBox.error("Sanction Advanced Amount not allowed while returning");
                        that.getView().byId("idSanctAdvAmt").setValueState("Error");
                        return;
                    }
                }
                // if (!that.onChangeSancAmnt()) {
                //     return;
                // }
                // if (that.PfcMDL.Particulars[3].endDate == "" || that.PfcMDL.Particulars[3].endDate == null) {
                //     sap.m.MessageBox.error("Please fill 'Extension of Current Applied Block' End Date.");
                //     that.PfcMDL.Particulars[3].valueState = "Error";
                //     return;
                // }
                if (!this.oRejectDialog4) {
                    this.oRejectDialog4 = new Dialog({
                        title: "Return request",
                        type: DialogType.Message,
                        content: [
                            new Label({
                                text: "Comments",
                                labelFor: "rejectionNote4"
                            }),
                            new TextArea("rejectionNote4", {
                                width: "100%",
                                placeholder: "Add note"
                            })
                        ],
                        beginButton: new Button({
                            type: sap.m.ButtonType.Emphasized,
                            text: "Return",
                            press: function () {
                                sap.ui.core.BusyIndicator.show(0);
                                var sText = sap.ui.getCore().byId("rejectionNote4").getValue();
                                var payload = that.SelReqData;
                                for (var i = 0; i < payload.RequestToDependent.results.length; i++) {
                                    delete payload.RequestToDependent.results[i].Attach;
                                }
                                payload.Status = "RETURNED";
                                payload.Comments = sText;
                                payload.ApprovedAdcAmt = that.getView().byId("idSanctAdvAmt").getValue();
                                // payload.ExtCurrAppBlStartD = that.PfcMDL.Particulars[3].startDate;
                                // if(that.PfcMDL.Particulars[3].startDate != null){
                                //     payload.ExtCurrAppBlStartD.setDate(payload.ExtCurrAppBlStartD.getDate() + 1);                  
                                // }
                                payload.ExtCurrAppBlEndD = that.PfcMDL.Particulars[3].endDate;
                                if (that.PfcMDL.Particulars[3].endDate != null) {
                                    payload.ExtCurrAppBlEndD.setHours(12, 0, 0, 0);
                                }
                                if (that.SelReqData.CurrentApproverLevel == "1") {
                                    payload.Approver1Comments = sText;
                                }
                                if (that.SelReqData.CurrentApproverLevel == "2") {
                                    payload.Approver2Comments = sText;
                                }
                                if (that.SelReqData.CurrentApproverLevel == "3") {
                                    payload.Approver3Comments = sText;
                                }
                                // sap.ui.core.BusyIndicator.show();
                                that.getOwnerComponent().getModel("TravelApprService").create("/RequestSet", payload, {
                                    success: (that._fCreateReqReqDataSuccessRet),
                                    error: (that._fBackEndInvocationError1)
                                });
                                this.oRejectDialog4.close();
                            }.bind(this)
                        }),
                        endButton: new Button({
                            text: "Cancel",
                            press: function () {
                                this.oRejectDialog4.close();
                            }.bind(this)
                        })
                    });
                }
                this.oRejectDialog4.open();
            },

            _fCreateReqReqDataSuccessRet: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                if (response.statusCode == "201") {
                    sap.m.MessageBox.success("Request has been Returned!", {
                        title: "Success",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getOwnerComponent().getRouter().navTo("LfcLtc");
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

            onPressReject: function () {
                if (that.getView().byId("idReqAdv").getValue() > "0.00") {
                    if (that.getView().byId("idSanctAdvAmt").getValue() !== "" && that.getView().byId("idSanctAdvAmt").getValue() != "0.00") {
                        sap.m.MessageBox.error("Sanction Advanced Amount not allowed while rejecting");
                        that.getView().byId("idSanctAdvAmt").setValueState("Error");
                        return;
                    }
                }
                // if (!that.onChangeSancAmnt()) {
                //     return;
                // }
                // if (that.PfcMDL.Particulars[3].endDate == "" || that.PfcMDL.Particulars[3].endDate == null) {
                //     sap.m.MessageBox.error("Please fill 'Extension of Current Applied Block' End Date.");
                //     that.PfcMDL.Particulars[3].valueState = "Error";
                //     return;
                // }
                if (!this.oRejectDialog5) {
                    this.oRejectDialog5 = new Dialog({
                        title: "Reject request",
                        type: DialogType.Message,
                        content: [
                            new Label({
                                text: "Comments",
                                labelFor: "rejectionNote5"
                            }),
                            new TextArea("rejectionNote5", {
                                width: "100%",
                                placeholder: "Add note"
                            })
                        ],
                        beginButton: new Button({
                            type: sap.m.ButtonType.Emphasized,
                            text: "Reject",
                            press: function () {
                                sap.ui.core.BusyIndicator.show(0);
                                var sText = sap.ui.getCore().byId("rejectionNote5").getValue();
                                var payload = that.SelReqData;
                                for (var i = 0; i < payload.RequestToDependent.results.length; i++) {
                                    delete payload.RequestToDependent.results[i].Attach;
                                }
                                payload.Status = "REJECTED";
                                payload.Comments = sText;
                                payload.ApprovedAdcAmt = that.getView().byId("idSanctAdvAmt").getValue();
                                // payload.ExtCurrAppBlStartD = that.PfcMDL.Particulars[3].startDate;
                                // if(that.PfcMDL.Particulars[3].startDate != null){
                                //     payload.ExtCurrAppBlStartD.setDate(payload.ExtCurrAppBlStartD.getDate() + 1);                  
                                // }
                                payload.ExtCurrAppBlEndD = that.PfcMDL.Particulars[3].endDate;
                                if (that.PfcMDL.Particulars[3].endDate != null) {
                                    payload.ExtCurrAppBlEndD.setHours(12, 0, 0, 0);
                                }

                                if (that.SelReqData.CurrentApproverLevel == "1") {
                                    payload.Approver1Comments = sText;
                                }
                                if (that.SelReqData.CurrentApproverLevel == "2") {
                                    payload.Approver2Comments = sText;
                                }
                                if (that.SelReqData.CurrentApproverLevel == "3") {
                                    payload.Approver3Comments = sText;
                                }
                                // sap.ui.core.BusyIndicator.show();
                                that.getOwnerComponent().getModel("TravelApprService").create("/RequestSet", payload, {
                                    success: (that._fCreateReqReqDataSuccessRej),
                                    error: (that._fBackEndInvocationError1)
                                });

                                this.oRejectDialog5.close();
                            }.bind(this)
                        }),
                        endButton: new Button({
                            text: "Cancel",
                            press: function () {
                                this.oRejectDialog5.close();
                            }.bind(this)
                        })
                    });
                }
                this.oRejectDialog5.open();
            },

            _fCreateReqReqDataSuccessRej: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                if (response.statusCode == "201") {
                    sap.m.MessageBox.success("Request has been Rejected!", {
                        title: "Success",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getOwnerComponent().getRouter().navTo("LfcLtc");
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
                if (that.getView().byId("idReqAdv").getValue() > "0.00") {
                    if (that.getView().byId("idSanctAdvAmt").getValue() == "" || that.getView().byId("idSanctAdvAmt").getValue() == 0) {
                        sap.m.MessageBox.error("Please fill Sanction Advanced Amount.");
                        that.getView().byId("idSanctAdvAmt").setValueState("Error");
                        return;
                    }
                    if (!that.onChangeSancAmnt()) {
                        return;
                    }
                }
                // if (that.PfcMDL.Particulars[3].endDate == "" || that.PfcMDL.Particulars[3].endDate == null) {
                //     sap.m.MessageBox.error("Please fill 'Extension of Current Applied Block' End Date.");
                //     that.PfcMDL.Particulars[3].valueState = "Error";
                //     return;
                // }
                if (!this.oRejectDialog1) {
                    this.oRejectDialog1 = new Dialog({
                        title: "Sanction request",
                        type: DialogType.Message,
                        content: [
                            new Label({
                                text: "Comments",
                                labelFor: "rejectionNote1"
                            }),
                            new TextArea("rejectionNote1", {
                                width: "100%",
                                placeholder: "Add note"
                            })
                        ],
                        beginButton: new Button({
                            type: sap.m.ButtonType.Emphasized,
                            text: "Sanction",
                            press: function () {
                                sap.ui.core.BusyIndicator.show(0);
                                var sText = sap.ui.getCore().byId("rejectionNote1").getValue();
                                var payload = that.SelReqData;
                                for (var i = 0; i < payload.RequestToDependent.results.length; i++) {
                                    delete payload.RequestToDependent.results[i].Attach;
                                }
                                payload.Status = "SANCTIONED";
                                payload.Comments = sText;
                                payload.ApprovedAdcAmt = that.getView().byId("idSanctAdvAmt").getValue();
                                // payload.ExtCurrAppBlStartD = that.PfcMDL.Particulars[3].startDate;
                                // if(that.PfcMDL.Particulars[3].startDate != null){
                                //     payload.ExtCurrAppBlStartD.setDate(payload.ExtCurrAppBlStartD.getDate() + 1);                  
                                // }
                                payload.ExtCurrAppBlEndD = that.PfcMDL.Particulars[3].endDate;
                                if (that.PfcMDL.Particulars[3].endDate != null) {
                                    payload.ExtCurrAppBlEndD.setHours(12, 0, 0, 0);
                                }
                                if (that.SelReqData.CurrentApproverLevel == "1") {
                                    payload.Approver1Comments = sText;
                                }
                                if (that.SelReqData.CurrentApproverLevel == "2") {
                                    payload.Approver2Comments = sText;
                                }
                                if (that.SelReqData.CurrentApproverLevel == "3") {
                                    payload.Approver3Comments = sText;
                                }
                                // sap.ui.core.BusyIndicator.show();
                                that.getOwnerComponent().getModel("TravelApprService").create("/RequestSet", payload, {
                                    success: (that._fCreateReqReqDataSuccess1),
                                    error: (that._fBackEndInvocationError1)
                                });
                                this.oRejectDialog1.close();
                            }.bind(this)
                        }),
                        endButton: new Button({
                            text: "Cancel",
                            press: function () {
                                this.oRejectDialog1.close();
                            }.bind(this)
                        })
                    });
                }
                this.oRejectDialog1.open();
            },

            _fCreateReqReqDataSuccess1: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                if (response.statusCode == "201") {
                    sap.m.MessageBox.success("Request has been Sanctioned !!", {
                        title: "Success",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getOwnerComponent().getRouter().navTo("LfcLtc");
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

            onPressRecom: function () {
                if (that.getView().byId("idReqAdv").getValue() > "0.00") {
                    if (that.getView().byId("idSanctAdvAmt").getValue() == "" || that.getView().byId("idSanctAdvAmt").getValue() == 0) {
                        sap.m.MessageBox.error("Please fill Sanction Advanced Amount.");
                        that.getView().byId("idSanctAdvAmt").setValueState("Error");
                        return;
                    }
                    if (!that.onChangeSancAmnt()) {
                        return;
                    }
                }
                // if (that.PfcMDL.Particulars[3].endDate == "" || that.PfcMDL.Particulars[3].endDate == null) {
                //     sap.m.MessageBox.error("Please fill 'Extension of Current Applied Block' End Date.");
                //     that.PfcMDL.Particulars[3].valueState = "Error";
                //     return;
                // }
                if (!this.oRejectDialog3) {
                    this.oRejectDialog3 = new Dialog({
                        title: "Recommend request",
                        type: DialogType.Message,
                        content: [
                            new Label({
                                text: "Comments",
                                labelFor: "rejectionNote3"
                            }),
                            new TextArea("rejectionNote3", {
                                width: "100%",
                                placeholder: "Add note"
                            })
                        ],
                        beginButton: new Button({
                            type: sap.m.ButtonType.Emphasized,
                            text: "Recommend",
                            press: function () {
                                sap.ui.core.BusyIndicator.show(0);
                                var sText = sap.ui.getCore().byId("rejectionNote3").getValue();
                                var payload = that.SelReqData;
                                for (var i = 0; i < payload.RequestToDependent.results.length; i++) {
                                    delete payload.RequestToDependent.results[i].Attach;
                                }
                                payload.Status = "RECOMMEND";
                                payload.Comments = sText;
                                payload.ApprovedAdcAmt = that.getView().byId("idSanctAdvAmt").getValue();
                                // payload.ExtCurrAppBlStartD = that.PfcMDL.Particulars[3].startDate;
                                // if(that.PfcMDL.Particulars[3].startDate != null){
                                //     payload.ExtCurrAppBlStartD.setHours(12,0,0,0);                  
                                // }
                                payload.ExtCurrAppBlEndD = that.PfcMDL.Particulars[3].endDate;
                                if (that.PfcMDL.Particulars[3].endDate != null) {
                                    payload.ExtCurrAppBlEndD.setHours(12, 0, 0, 0);
                                }
                                if (that.SelReqData.CurrentApproverLevel == "1") {
                                    payload.Approver1Comments = sText;
                                }
                                if (that.SelReqData.CurrentApproverLevel == "2") {
                                    payload.Approver2Comments = sText;
                                }
                                if (that.SelReqData.CurrentApproverLevel == "3") {
                                    payload.Approver3Comments = sText;
                                }

                                // sap.ui.core.BusyIndicator.show();
                                that.getOwnerComponent().getModel("TravelApprService").create("/RequestSet", payload, {
                                    success: (that._fCreateReqReqDataSuccessRec),
                                    error: (that._fBackEndInvocationError1)
                                });

                                this.oRejectDialog3.close();
                            }.bind(this)
                        }),
                        endButton: new Button({
                            text: "Cancel",
                            press: function () {
                                this.oRejectDialog3.close();
                            }.bind(this)
                        })
                    });
                }
                this.oRejectDialog3.open();
            },

            _fCreateReqReqDataSuccessRec: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                if (response.statusCode == "201") {
                    sap.m.MessageBox.success("Request has been Recommended !!", {
                        title: "Success",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getOwnerComponent().getRouter().navTo("LfcLtc");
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
                // that.getView().byId(actionButtonId).setEnabled(true);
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
                            that.getOwnerComponent().getRouter().navTo("LfcLtc");
                        }
                    }
                });
            }
        });
    });
