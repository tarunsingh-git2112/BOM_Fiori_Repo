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

        return Controller.extend("zpayrolapproval.controller.OfficiatingAppr", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('OfficiatingAppr').attachPatternMatched(this._onObjectMatched, this);

            },
            _onObjectMatched: function (oEvent) {
                var that = this;
                // debugger
                if (sap.ui.getCore().getModel("OgolbelModel")) {
                    var Data = sap.ui.getCore().getModel("OgolbelModel").getData();
                    var ReqId = Data[0].RequestId;
                    var PerId = Data[0].PfNo;
                    this.ReqId = ReqId;
                    this.PerId = PerId;
                }
                var odataModel = new sap.ui.model.json.JSONModel();
                odataModel.setData([]);

                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");

                var oHistoryModel = new sap.ui.model.json.JSONModel();
                oHistoryModel.setData([]);
                this.getView().setModel(oHistoryModel, "oHistoryModel");


                this.Headerdata = [];
                this.getView().setModel(odataModel, "odataModel");
                this.getView().getModel("OffAllowModel").read("/OfficiatingAllowanceSet(RequestId='" + ReqId + "',Pernr='" + PerId + "')", {
                    urlParameters: {
                        "$expand": "Attachments"
                    },
                    success: function (oData, response) {
                        this.Headerdata.push(oData);
                        this.getView().byId("idEmpApptext").setText("Name :" + oData.Name);
                        this.getView().byId("idEmpApptextsnapped").setText(oData.Name);
                        this.getView().byId("idempAppId").setText(Number(oData.Pernr).toString());
                        this.getView().byId("idBankBranchCode").setText(oData.BranchText + " (" + oData.BranchCode + ")");
                        this.getView().byId("idDesignation").setText(oData.CadreDesignation + " (" + oData.CadreCode + ")");
                        this.getView().byId("idZone").setText(oData.ZoneText + " (" + oData.ZoneCode + ")");
                        this.getView().byId("idAccount").setText(oData.AccountNo);
                        this.getView().getModel("odataModel").setData(oData);
                        this.getView().getModel("AttachModel").setData(oData.Attachments.results);

                        var filters = [];
                        filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, oData.Pernr));
                        this.getView().getModel("OffAllowModel").read("/OfficiatingAllowanceSet", {
                            filters: filters,
                            success: function (oData, response) {
                                this.getView().getModel("oHistoryModel").setData(oData.results);
                            }.bind(this),
                            error: function (error, response) {

                            }.bind(this)

                        });





                    }.bind(this),
                    error: function (error, response) {
                        if (error.message === "HTTP request failed") {
                            that.onfunctionerror(error.message);
                        } else {
                            var data = JSON.parse(error.responseText);
                            if (data) {
                                var Mssg = data.error.message.value;
                                that.onfunctionerror(Mssg);
                            }
                        }
                    }.bind(this)

                });

            },
            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                window.open(obj.URI);
            },
            onPressNavbutton: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Mainapproval");
            },
            onUpdatedata: function (value) {
                var that = this;
                var ReqId = this.ReqId;
                var PerId = this.PerId;
                sap.ui.core.BusyIndicator.show();
                this.getView().byId("idBtnApprove").setEnabled(false);
                this.Headerdata[0].ClaimStatus = value;
                this.Headerdata[0].ApproverComments = "";
                var oModel = this.getView().getModel("OffAllowModel");
                oModel.setUseBatch(false);
                delete this.Headerdata[0].Attachments;

                oModel.update("/OfficiatingAllowanceSet(RequestId='" + ReqId + "',Pernr='" + PerId + "')", this.Headerdata[0], {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().byId("idBtnApprove").setEnabled(true);
                        var oResponseHeader = response.headers["sap-message"];
                        var oResponseMessage = JSON.parse(oResponseHeader);
                        sap.m.MessageBox.success(
                            oResponseMessage.message, {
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
            onPressRejectcall: function (rejecttxt) {
                var that = this;
                var ReqId = this.ReqId;
                var PerId = this.PerId;
                sap.ui.core.BusyIndicator.show();
                var value = "R";
                this.Headerdata[0].ClaimStatus = value;
                this.Headerdata[0].ApproverComments = rejecttxt;
                var oModel = this.getView().getModel("OffAllowModel");
                oModel.setUseBatch(false);
                delete this.Headerdata[0].Attachments;
                oModel.update("/OfficiatingAllowanceSet(RequestId='" + ReqId + "',Pernr='" + PerId + "')", this.Headerdata[0], {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        var oResponseHeader = response.headers["sap-message"];
                        var oResponseMessage = JSON.parse(oResponseHeader);
                        sap.m.MessageBox.success(
                            oResponseMessage.message, {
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
            onPressAppr: function () {
                var value = "A";
                this.onUpdatedata(value);

            },
            onPressReject: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: 'Reject Officiating Allowance',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject Officiating Allowance',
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

