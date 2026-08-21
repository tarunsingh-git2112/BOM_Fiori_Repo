sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, Dialog, Label, Text, TextArea, Button, MobileLibrary) {
        "use strict";

        return Controller.extend("zpayrolapproval.controller.SaladvAppr", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('SaladvAppr').attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function (oEvent) {
                var ReqId = oEvent.getParameter('arguments').RequestId;
                var PerId = Number(oEvent.getParameter('arguments').PfNo).toString();
                var odataModel = new sap.ui.model.json.JSONModel();
                odataModel.setData([]);
                this.Headerdata = [];
                this.getView().setModel(odataModel, "odataModel");
                this.getView().getModel("SalAllowModel").read("/HEADERSet(ReqId='" + ReqId + "',PfNo='" + PerId + "')", {
                    success: function (oData, response) {
                       
                        this.Headerdata.push(oData);
                        this.getView().byId("idEmpApptext").setText("Name :" + oData.Name);
                        this.getView().byId("idEmpApptextsnapped").setText(oData.Name);
                        this.getView().byId("idempAppId").setText(Number(oData.PfNo).toString());
                        this.getView().byId("idBankBranchCode").setText(oData.BranchText + " (" + oData.Branch + ")");
                        this.getView().byId("idDesignation").setText(oData.Cadre + " (" + oData.Cadre + ")");
                        this.getView().byId("idZone").setText(oData.ZoneText + " (" + oData.Zzone + ")");
                        this.getView().byId("idAccount").setText(oData.AccountNo);
                        this.getView().getModel("odataModel").setData(oData);
                    }.bind(this),
                    error: function (error, response) {
                        // debugger;
                    }.bind(this)

                });

            },
            onPressNavbutton: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Mainapproval");
            },
            onPressAppr: function () {
                var value = "A";
                this.onUpdatedata(value);

            },
            onUpdatedata: function (value) {
                // debugger
                var that = this;
                sap.ui.core.BusyIndicator.show();
                this.getView().byId("idBtnApprove").setEnabled(false);
                this.Headerdata[0].ReqForStatus = value;
                this.Headerdata[0].RejectReason = "";
                var oModel = this.getView().getModel("SalAllowModel");
                oModel.setUseBatch(false);
                oModel.update("/HEADERSet(PfNo='" + this.Headerdata[0].PfNo + "',ReqId='" + this.Headerdata[0].ReqId + "')", this.Headerdata[0], {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().byId("idBtnApprove").setEnabled(true);
                        sap.m.MessageBox.success(
                            "Request has been Approved", {
                            title: "Information",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    that.onPressNavbutton();
                                }
                            }
                        });
                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().byId("idBtnApprove").setEnabled(true);
                        sap.m.MessageToast.show("Error");
                        var data = JSON.parse(error.responseText);
                        if (data) {
                            var Mssg = data.error.message.value;
                            that.onfunctionerror(Mssg);
                        }
                    }.bind(this)

                });
            },
            onPressRejectcall: function (rejecttxt) {
                var that = this;
                sap.ui.core.BusyIndicator.show();
                var value = "R";
                this.Headerdata[0].ReqForStatus = value;
                this.Headerdata[0].RejectReason = rejecttxt;
                var oModel = this.getView().getModel("SalAllowModel");
                oModel.setUseBatch(false);
                oModel.update("/HEADERSet(ReqId='" + this.Headerdata[0].ReqId + "',PfNo='" + this.Headerdata[0].PfNo + "')", this.Headerdata[0], {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        sap.m.MessageBox.success(
                            "Request has been Rejected", {
                            title: "Information",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    that.onPressNavbutton();
                                }
                            }
                        });
                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();
                        sap.m.MessageToast.show("Error");
                        var data = JSON.parse(error.responseText);
                        if (data) {
                            var Mssg = data.error.message.value;
                            that.onfunctionerror(Mssg);
                        }
                    }.bind(this)

                });
            },
            onfunctionerror: function (mesg) {
                var that = this;
                sap.m.MessageBox.error(
                    mesg, {
                    title: "Information",
                    actions: [sap.m.MessageBox.Action.OK],
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.onPressNavbutton();
                        }
                    }
                });
            },
            onPressReject: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: 'Reject Salary Advance',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject Salary Advance',
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 30,
                            showExceededText: true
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
        });

    });

