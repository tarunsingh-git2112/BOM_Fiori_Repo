sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/DateFormat",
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
    function (Controller, JSONModel, DateFormat, MessageBox, MessageToast, Dialog, DialogType, Label, Text, TextArea, Button, MobileLibrary) {
        "use strict";

        var that, sPernr, sReqId, sOthersPernr, LocationFrom, LocationTo, RequestHeaderMDL, LocationMDL, TourTypeMDL, RequestDetailsMDL, AttachModel, oServiceModel, oModelClaim, excelContent, oModelData;

        return Controller.extend("ztravelreq.controller.LFCClaim", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('LFCClaim').attachPatternMatched(this._onObjectMatched, this);
            },

            onPressNavBack: function () {
                this.getOwnerComponent().getRouter().navTo("LfcLtc");
            },

            _onObjectMatched: function (oEvent) {
                that = this;
                var oModelClaimTable = new JSONModel();
                oModelClaimTable.setSizeLimit(500);
                this.getView().setModel(oModelClaimTable, "oModelClaimTable");

                this.PfcMDL = {
                    Particulars: [],
                    Copassenger: [],
                    Dep: []

                };

                var oModelClaim = new JSONModel(this.PfcMDL);
                oModelClaim.setSizeLimit(5000);
                this.getView().setModel(oModelClaim, "oModelClaim");

                this.PfcMDL.Particulars.push({
                    particulars: "LTC / LFC Current Block",
                    startDate: "",
                    endDate: "",
                    //  valueState:"Success",
                    edit: false
                });
                this.PfcMDL.Particulars.push({
                    particulars: "Last Availed Block",
                    startDate: "",
                    endDate: "",
                    // valueState:"Success",
                    edit: false
                });
                this.PfcMDL.Particulars.push({
                    particulars: "Current Block Applied",
                    startDate: "",
                    endDate: "",
                    //  valueState:"Success",
                    edit: false
                });
                this.PfcMDL.Particulars.push({
                    particulars: "Extension for Current Block",
                    startDate: "",
                    endDate: "",
                    //valueState:"Success",
                    edit: false
                });

                var oModelClaimExpense = new JSONModel();
                oModelClaimExpense.setSizeLimit(5000);
                this.getView().setModel(oModelClaimExpense, "oModelClaimExpense");

                var sReqId = oEvent.getParameter('arguments').RequestId,
                    sPernr = oEvent.getParameter('arguments').PfNo;

                var oBackEndModel = this.getOwnerComponent().getModel("TravelApprService");
                sap.ui.core.BusyIndicator.show();

                this.getView().byId("idExitFull").setVisible(false);

                oBackEndModel.read("/ClaimSet(Pernr='" + sPernr + "',Reqid='" + sReqId + "',RequType='N')", {
                    urlParameters: {
                        "$expand": "ClaimToHeader,ClaimToDependent,ClaimToAttachment,ClaimToExpense"
                    },
                    success: (that._fGetReqReqDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            _fGetReqReqDataSuccess: function (oData) {
                var i, j, DepDet = {};

                that.SelReqData = oData;
                that.SelReqData.SanctionedAmt = oData.PlNetAmt;
                that.getView().byId("idTotPLAmt").setValue(oData.PlNetAmt);
                that.getView().getModel("oModelClaimTable").setData(oData);
                that.getView().getModel("oModelClaimExpense").setData(oData.ClaimToExpense);

                if (oData.ClaimToExpense.results.length > 0) {
                    var totSan = 0;
                    for (var i = 0; i < oData.ClaimToExpense.results.length; i++) {
                        totSan = totSan + Number(oData.ClaimToExpense.results[i].SanctionedAmt);
                    }
                    that.getView().byId("idTotExpAmt").setValue(parseFloat(totSan).toFixed(2));
                }

                if (oData.ClaimToHeader) {
                    if (oData.ClaimToHeader.IsHandicapped == "X") {
                        that.getView().byId("idCoPssngr").setVisible(true);
                    } else {
                        that.getView().byId("idCoPssngr").setVisible(false);
                    }
                }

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
                    that.getView().byId("idPrevLeav2").setValue("");
                    that.getView().byId("idPrevLeav2").setVisible(false);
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
                    that.getView().byId("idApprDist").setEditable(false);
                    that.getView().byId("idSanAmt").setEditable(false);
                }

                if (oData.CurrentApproverLevel == "") {
                    that.getView().byId("idBtnRecom").setVisible(false);
                    that.getView().byId("idBtnVerify").setVisible(false);
                    that.getView().byId("idBtnSanction").setVisible(false);
                    that.getView().byId("idBtnReturn").setVisible(false);
                    that.getView().byId("idBtnReject").setVisible(false);
                    that.getView().byId("idApprDist").setEditable(false);
                    that.getView().byId("idSanAmt").setEditable(false);
                }

                for (i = 0; i < that.PfcMDL.Particulars.length; i++) {
                    if (that.PfcMDL.Particulars[i].particulars == "LTC / LFC Current Block") {
                        that.PfcMDL.Particulars[i].startDate = oData.LfcCurStartDat;
                        that.PfcMDL.Particulars[i].endDate = oData.LfcCurEndDat;
                    } else if (that.PfcMDL.Particulars[i].particulars == "Last Availed Block") {
                        that.PfcMDL.Particulars[i].startDate = oData.LfcLastAvStDat;
                        that.PfcMDL.Particulars[i].endDate = oData.LfcLastAvEdDat;
                    } else if (that.PfcMDL.Particulars[i].particulars == "Current Block Applied") {
                        that.PfcMDL.Particulars[i].startDate = oData.CurApplStartDat;
                        that.PfcMDL.Particulars[i].endDate = oData.CurApplEndDat;
                    } else if (that.PfcMDL.Particulars[i].particulars == "Extension for Current Block") {
                        that.PfcMDL.Particulars[i].startDate = oData.ExtCurrAppBlStartD;
                        that.PfcMDL.Particulars[i].endDate = oData.ExtCurrAppBlEndD;
                    }
                }

                for (var j = 0; j < oData.ClaimToDependent.results.length; j++) {
                    if (oData.ClaimToDependent.results[j].SrNo == 99) {
                        that.PfcMDL.Copassenger.push(oData.ClaimToDependent.results[j]);
                    } else {
                        that.PfcMDL.Dep.push(oData.ClaimToDependent.results[j]);
                    }
                }

                // for attachment details change on 23/05/2023
                for (j = 0; j < oData.ClaimToAttachment.results.length; j++) {
                    for (i = 0; i < oData.ClaimToExpense.results.length; i++) {
                        if (oData.ClaimToAttachment.results[j].SrNo == oData.ClaimToExpense.results[i].SrNo) {
                            that.getView().getModel("oModelClaimExpense").oData.results[i].Attach = {};
                            that.getView().getModel("oModelClaimExpense").oData.results[i].Attach.FileName = oData.ClaimToAttachment.results[j].FileName;
                            that.getView().getModel("oModelClaimExpense").oData.results[i].Attach.MimeType = oData.ClaimToAttachment.results[j].MimeType;
                            that.getView().getModel("oModelClaimExpense").oData.results[i].Attach.Value = oData.ClaimToAttachment.results[j].Value;
                            that.getView().getModel("oModelClaimExpense").oData.results[i].Attach.URL = oData.ClaimToAttachment.results[j].URL;
                        }
                    }
                }

                if (that.getView().byId("idApprDist").getValue() != "") {
                    that.getView().byId("idApprDist").setValueState("Success");
                }

                that.getView().getModel("oModelClaim").refresh();
                that.getView().getModel("oModelClaimExpense").refresh();
                sap.ui.core.BusyIndicator.hide();
            },

            onChangeApprDis: function () {
                if (that.getView().byId("idApprDist").getValue() == "") {
                    that.getView().byId("idApprDist").setValueState("Error");
                } else {
                    that.getView().byId("idApprDist").setValueState("Success");
                }
            },

            //not in use
            onDownmloadDepAttch: function (oEvent) {
                // var str = oEvent.getSource().getBindingContext('oModelClaimTable').getPath();
                // str = str.substring(str.length - 1, str.length);
                // var index = parseInt(str);
                // var URL = this.SelReqData.RequestToDependent.results[index].URL;
                // var sServiceURL = this.getView().getModel("PfcPtcRequest").sServiceUrl;
                // URL = sServiceURL + URL;
                var URL = oEvent.getSource().getBindingContext('oModelClaim').getObject().URL;
                window.open(URL);
            },

            //not in use
            onDownmloadCoppsnrAttch: function (oEvent) {
                var URL = oEvent.getSource().getBindingContext('oModelClaim').getObject().URL;
                window.open(URL);
            },

            //not in use
            onDownmloadCoppsnrAttchExp: function (oEvent) {
                var URL = oEvent.getSource().getBindingContext('oModelClaimExpense').getObject().URL;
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
                var obj = oEvent.getSource().getBindingContext("oModelClaim").getObject();
                // if (obj.URL) {
                //     window.open(URL);
                // } else {
                const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                const url = URL.createObjectURL(blob);
                window.open(url);
                // }
            },

            handleLinkCoPssngrPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("oModelClaim").getObject();
                // if (obj.URL) {
                //     window.open(URL);
                // } else {
                const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                const url = URL.createObjectURL(blob);
                window.open(url);
                // }
            },

            handleLinkExpensePress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("oModelClaimExpense").getObject().Attach;
                // if (obj.URL) {
                //     window.open(URL);
                // } else {
                const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                const url = URL.createObjectURL(blob);
                window.open(url);
                // }
            },

            onChangeSanAmt: function (oEvent) {
                var path = oEvent.getSource().getBindingContext("oModelClaimExpense").getPath().split("/")[2];
                if (that.SelReqData.ClaimToExpense.results[path].SanctionedAmt == "") {
                    sap.m.MessageBox.error("Sanction Amount cannot be empty!");
                    return;
                }
                else {
                    if (Number(that.SelReqData.ClaimToExpense.results[path].SanctionedAmt) <= Number(that.SelReqData.ClaimToExpense.results[path].TotalExpense)) {
                        that.SelReqData.ClaimToExpense.results[path].SanctionedAmt = parseFloat(that.SelReqData.ClaimToExpense.results[path].SanctionedAmt).toFixed(2);
                        that.getView().getModel("oModelClaimExpense").refresh();
                        var SanctionedExpAmt = 0;
                        if (that.SelReqData.ClaimToExpense.results.length > 0) {
                            for (var i = 0; i < that.SelReqData.ClaimToExpense.results.length; i++) {
                                SanctionedExpAmt = SanctionedExpAmt + Number(that.SelReqData.ClaimToExpense.results[i].SanctionedAmt);
                            }
                            that.getView().byId("idTotExpAmt").setValue(parseFloat(SanctionedExpAmt).toFixed(2));
                            var total = Number(that.SelReqData.PlNetAmt) + Number(SanctionedExpAmt);
                            that.SelReqData.SanctionedAmt = parseFloat(total).toFixed(2);
                            that.getView().getModel("oModelClaimTable").refresh();
                        }
                        var AdvanceTaken = that.SelReqData.ApprovedAdcAmt;
                        var NetAmt = Number(SanctionedExpAmt) - Number(AdvanceTaken);
                        // if(NetAmt < 0){
                        //     that.SelReqData.NetAmount =  parseFloat(NetAmt).toFixed(2);
                        // }
                        // else {
                        //     that.SelReqData.NetAmount = "0.00";
                        // }
                        that.SelReqData.NetAmount = parseFloat(NetAmt).toFixed(2);
                        that.getView().getModel("oModelClaimTable").refresh();
                    }
                    else {
                        sap.m.MessageBox.error("Sanction Amount cannot be greater than the total expense amount");
                        return;
                    }
                }
            },

            //not in use
            onDownmloadReqAttch: function (oEvent) {
                var URL = "";
                for (var j = 0; j < that.SelReqData.RequestToAttachment.results.length; j++) {
                    if (that.SelReqData.RequestToAttachment.results[j].SrNo == 0) {
                        URL = that.SelReqData.RequestToAttachment.results[j].Url;
                    }
                }
                if (URL != "") {
                    window.open(URL);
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

            //Change on 22.06.2023 - to retotal amount before backend call
            fnRefreshTotalAmount: function () {
                var SanctionedExpAmt = 0;
                if (that.SelReqData.ClaimToExpense.results.length > 0) {
                    for (var i = 0; i < that.SelReqData.ClaimToExpense.results.length; i++) {
                        SanctionedExpAmt = SanctionedExpAmt + Number(that.SelReqData.ClaimToExpense.results[i].SanctionedAmt);
                    }
                    that.getView().byId("idTotExpAmt").setValue(parseFloat(SanctionedExpAmt).toFixed(2));
                    var total = Number(that.SelReqData.PlNetAmt) + Number(SanctionedExpAmt);
                    that.SelReqData.SanctionedAmt = parseFloat(total).toFixed(2);
                }
                var AdvanceTaken = that.SelReqData.ApprovedAdcAmt;
                var NetAmt = Number(SanctionedExpAmt) - Number(AdvanceTaken);
                that.SelReqData.NetAmount = parseFloat(NetAmt).toFixed(2);
                that.getView().getModel("oModelClaimTable").refresh();
            },

            onPressVerified: function () {
                if (that.getView().byId("idApprDist").getValue() == "") {
                    sap.m.MessageBox.error("Please fill Approved Distance");
                    that.getView().byId("idApprDist").setValueState("Error");
                    return;
                }

                //calculation of sanction amount
                var aModel = that.getView().getModel("oModelClaimExpense");
                var aTotal = 0;
                if (aModel.getData()) {
                    for (var z = 0; z < aModel.getData().results.length; z++) {
                        aTotal = aTotal + parseFloat(aModel.getData().results[z].SanctionedAmt);
                        if (aModel.getData().results[z].SanctionedAmt == "") {       // new change on 29/05/2023 - sanction amount can be zero.
                            sap.m.MessageBox.error("Please fill 'Sanction Amount' in '" + parseInt(z + 1) + "' row of Expense Type Details.");
                            return;
                        }
                        if (parseFloat(aModel.getData().results[z].SanctionedAmt) > parseFloat(aModel.getData().results[z].TotalExpense)) {
                            sap.m.MessageBox.error("'Sanction Amount' can not be greater than 'Total Rs' in row " + parseInt(z + 1));
                            return;
                        }
                    }
                }

                that.fnRefreshTotalAmount();       //Change on 22.06.2023 - to retotal amount before backend call

                var payload = that.SelReqData;
                for (var i = 0; i < payload.ClaimToExpense.results.length; i++) {
                    delete payload.ClaimToExpense.results[i].Attach;
                }
                payload.Status = "VERIFIED";
                payload.ApprovedDistance = that.getView().byId("idApprDist").getValue();
                //  payload.SanctionedAmt = parseFloat(payload.SanctionedAmt) + aTotal;
                // payload.SanctionedAmt = aTotal;
                payload.SanctionedAmt = that.getView().byId("idTotSanAmt").getValue();
                payload.SanctionedAmt = payload.SanctionedAmt.toString();
                // that.getView().byId("idReqAttchDnld").setValue(payload.SanctionedAmt);

                if (!this.oRejectDialog) {
                    this.oRejectDialog = new Dialog({
                        title: "Verified",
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
                                payload.Comments = sText;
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
                                that.getOwnerComponent().getModel("TravelApprService").create("/ClaimSet", payload, {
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
                    var sMsg = "Error occured at backend: unable to update.";
                    sap.m.MessageBox.error(sMsg, {
                        title: "Error"
                    });
                }
            },

            onPressReturn: function () {
                // if (that.getView().byId("idApprDist").getValue() == "") {
                //     sap.m.MessageBox.error("Please fill Approved Distance");
                //     that.getView().byId("idApprDist").setValueState("Error");
                //     return;
                // }

                //calculation of sanction amount
                var aModel = that.getView().getModel("oModelClaimExpense");
                var aTotal = 0;
                if (aModel.getData()) {
                    for (var z = 0; z < aModel.getData().results.length; z++) {
                        aTotal = aTotal + parseFloat(aModel.getData().results[z].SanctionedAmt);
                        if (aModel.getData().results[z].SanctionedAmt == "") {
                            sap.m.MessageBox.error("Please fill 'Sanction Amount' in '" + parseInt(z + 1) + "' row of Expense Type Details.");
                            return;
                        }
                        if (parseFloat(aModel.getData().results[z].SanctionedAmt) > parseFloat(aModel.getData().results[z].TotalExpense)) {
                            sap.m.MessageBox.error("'Sanction Amount' can not be greater than 'Total Rs' in row " + parseInt(z + 1));
                            return;
                        }
                    }
                }

                that.fnRefreshTotalAmount();       //Change on 22.06.2023 - to retotal amount before backend call

                var payload = that.SelReqData;
                for (var i = 0; i < payload.ClaimToExpense.results.length; i++) {
                    delete payload.ClaimToExpense.results[i].Attach;
                }
                payload.Status = "RETURNED";
                payload.ApprovedDistance = that.getView().byId("idApprDist").getValue();
                //  payload.SanctionedAmt = parseFloat(payload.SanctionedAmt) + aTotal;
                // payload.SanctionedAmt = aTotal;
                payload.SanctionedAmt = that.getView().byId("idTotSanAmt").getValue();
                payload.SanctionedAmt = payload.SanctionedAmt.toString();
                // that.getView().byId("idReqAttchDnld").setValue(payload.SanctionedAmt);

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
                                payload.Comments = sText;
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
                                that.getOwnerComponent().getModel("TravelApprService").create("/ClaimSet", payload, {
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
                // if (that.getView().byId("idApprDist").getValue() == "") {
                //     sap.m.MessageBox.error("Please fill Approved Distance");
                //     that.getView().byId("idApprDist").setValueState("Error");
                //     return;
                // }
                //calculation of sanction amount
                var aModel = that.getView().getModel("oModelClaimExpense");
                var aTotal = 0;
                if (aModel.getData()) {
                    for (var z = 0; z < aModel.getData().results.length; z++) {
                        aTotal = aTotal + parseFloat(aModel.getData().results[z].SanctionedAmt);
                        if (aModel.getData().results[z].SanctionedAmt == "") {
                            sap.m.MessageBox.error("Please fill 'Sanction Amount' in '" + parseInt(z + 1) + "' row of Expense Type Details.");
                            return;
                        }
                        if (parseFloat(aModel.getData().results[z].SanctionedAmt) > parseFloat(aModel.getData().results[z].TotalExpense)) {
                            sap.m.MessageBox.error("'Sanction Amount' can not be greater than 'Total Rs' in row " + parseInt(z + 1));
                            return;
                        }
                    }
                }

                that.fnRefreshTotalAmount();       //Change on 22.06.2023 - to retotal amount before backend call

                var payload = that.SelReqData;
                for (var i = 0; i < payload.ClaimToExpense.results.length; i++) {
                    delete payload.ClaimToExpense.results[i].Attach;
                }
                payload.Status = "REJECTED";
                payload.ApprovedDistance = that.getView().byId("idApprDist").getValue();
                //  payload.SanctionedAmt = parseFloat(payload.SanctionedAmt) + aTotal;
                // payload.SanctionedAmt = aTotal;
                payload.SanctionedAmt = that.getView().byId("idTotSanAmt").getValue();
                payload.SanctionedAmt = payload.SanctionedAmt.toString();
                // that.getView().byId("idReqAttchDnld").setValue(payload.SanctionedAmt);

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
                                payload.Comments = sText;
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
                                that.getOwnerComponent().getModel("TravelApprService").create("/ClaimSet", payload, {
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
                if (that.getView().byId("idApprDist").getValue() == "") {
                    sap.m.MessageBox.error("Please fill Approved Distance");
                    that.getView().byId("idApprDist").setValueState("Error");
                    return;
                }
                //calculation of sanction amount
                var aModel = that.getView().getModel("oModelClaimExpense");
                var aTotal = 0;
                if (aModel.getData()) {
                    for (var z = 0; z < aModel.getData().results.length; z++) {
                        aTotal = aTotal + parseFloat(aModel.getData().results[z].SanctionedAmt);
                        if (aModel.getData().results[z].SanctionedAmt == "") {
                            sap.m.MessageBox.error("Please fill 'Sanction Amount' in '" + parseInt(z + 1) + "' row of Expense Type Details.");
                            return;
                        }
                        if (parseFloat(aModel.getData().results[z].SanctionedAmt) > parseFloat(aModel.getData().results[z].TotalExpense)) {
                            sap.m.MessageBox.error("'Sanction Amount' can not be greater than 'Total Rs' in row " + parseInt(z + 1));
                            return;
                        }
                    }
                }

                that.fnRefreshTotalAmount();       //Change on 22.06.2023 - to retotal amount before backend call

                var payload = that.SelReqData;
                for (var i = 0; i < payload.ClaimToExpense.results.length; i++) {
                    delete payload.ClaimToExpense.results[i].Attach;
                }
                //  payload.SanctionedAmt = parseFloat(payload.SanctionedAmt) + aTotal;
                // payload.SanctionedAmt = aTotal;
                payload.SanctionedAmt = that.getView().byId("idTotSanAmt").getValue();
                payload.SanctionedAmt = payload.SanctionedAmt.toString();
                // that.getView().byId("idReqAttchDnld").setValue(payload.SanctionedAmt);
                payload.Status = "SANCTIONED";
                payload.ApprovedDistance = that.getView().byId("idApprDist").getValue();

                if (!this.oRejectDialog1) {
                    this.oRejectDialog1 = new Dialog({
                        title: "Sanction request",
                        type: DialogType.Message,
                        content: [
                            new Label({
                                text: "Comments",
                                labelFor: "rejectionNote10"
                            }),
                            new TextArea("rejectionNote10", {
                                width: "100%",
                                placeholder: "Add note"
                            })
                        ],
                        beginButton: new Button({
                            type: sap.m.ButtonType.Emphasized,
                            text: "Sanction",
                            press: function () {
                                sap.ui.core.BusyIndicator.show(0);
                                var sText = sap.ui.getCore().byId("rejectionNote10").getValue();
                                payload.Comments = sText;
                                payload.ApprovedDistance = that.getView().byId("idApprDist").getValue();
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
                                that.getOwnerComponent().getModel("TravelApprService").create("/ClaimSet", payload, {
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
                    sap.m.MessageBox.success("Request has been Sanctioned!", {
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
                if (that.getView().byId("idApprDist").getValue() == "") {
                    sap.m.MessageBox.error("Please fill Approved Distance");
                    that.getView().byId("idApprDist").setValueState("Error");
                    return;
                }
                //calculation of sanction amount
                var aModel = that.getView().getModel("oModelClaimExpense");
                var aTotal = 0;
                if (aModel.getData()) {
                    for (var z = 0; z < aModel.getData().results.length; z++) {
                        aTotal = aTotal + parseFloat(aModel.getData().results[z].SanctionedAmt);
                        if (aModel.getData().results[z].SanctionedAmt == "") {
                            sap.m.MessageBox.error("Please fill 'Sanction Amount' in '" + parseInt(z + 1) + "' row of Expense Type Details.");
                            return;
                        }
                        if (parseFloat(aModel.getData().results[z].SanctionedAmt) > parseFloat(aModel.getData().results[z].TotalExpense)) {
                            sap.m.MessageBox.error("'Sanction Amount' can not be greater than 'Total Rs' in row " + parseInt(z + 1));
                            return;
                        }
                    }
                }

                that.fnRefreshTotalAmount();       //Change on 22.06.2023 - to retotal amount before backend call

                var payload = that.SelReqData;
                for (var i = 0; i < payload.ClaimToExpense.results.length; i++) {
                    delete payload.ClaimToExpense.results[i].Attach;
                }
                payload.Status = "RECOMMEND";
                payload.ApprovedDistance = that.getView().byId("idApprDist").getValue();
                //  payload.SanctionedAmt = parseFloat(payload.SanctionedAmt) + aTotal;
                // payload.SanctionedAmt = aTotal;
                payload.SanctionedAmt = that.getView().byId("idTotSanAmt").getValue();
                payload.SanctionedAmt = payload.SanctionedAmt.toString();
                // that.getView().byId("idReqAttchDnld").setValue(payload.SanctionedAmt);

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
                                payload.Comments = sText;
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
                                that.getOwnerComponent().getModel("TravelApprService").create("/ClaimSet", payload, {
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
                    sap.m.MessageBox.success("Request has been Recommended!", {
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
                    var sMsg = "Error occured at backend: unable to update!";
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
                            that.getOwnerComponent().getRouter().navTo("RequestView");
                        }
                    }
                });
            }
        });
    });
