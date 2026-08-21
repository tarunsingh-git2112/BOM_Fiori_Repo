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

        return Controller.extend("zpayrolapproval.controller.OwnhouseAppr", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('OwnhouseAppr').attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function (oEvent) {
                var that = this;
                if (sap.ui.getCore().getModel("OgolbelModel")) {
                    var Data = sap.ui.getCore().getModel("OgolbelModel").getData();
                    var ReqId = Data[0].RequestId;
                    var PerId = Data[0].PfNo;
                    this.ReqId = ReqId;
                    this.PerId = PerId;
                }
                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");

                var OwnHouseHRALocalModel = new sap.ui.model.json.JSONModel();
                OwnHouseHRALocalModel.setData([]);
                this.getView().setModel(OwnHouseHRALocalModel, "OwnHouseHRALocalModel");

                var SubscriptionTabModel = new sap.ui.model.json.JSONModel();
                SubscriptionTabModel.setData([]);
                this.getView().setModel(SubscriptionTabModel, "SubscriptionTabModel");

                this.Headerdata = [];
                this.getView().getModel("OwnHouseAllowModel").read("/HRAHeaderSet(ReqId='" + ReqId + "',Pernr='" + PerId + "')", {
                    success: function (oData, response) {
                        // debugger
                        this.Headerdata.push(oData);
                        this.getView().byId("_IDGenLabel13").setText("B = " + oData.Percentage + " Of Basic Pay + PQP");
                        this.getView().getModel("OwnHouseHRALocalModel").setData(oData);

                        var filters = [];
                        //    filters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, req));
                        filters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, this.ReqId));
                        filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, this.PerId));
                        this.getView().getModel("OwnHouseAllowModel").read("/AttachmentSet", {
                            filters: filters,
                            success: function (oData, response) {
                                this.getView().getModel("AttachModel").setData(oData.results);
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
                window.open(obj.Url);
                // debugger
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
                this.Headerdata[0].Status = value;
                this.Headerdata[0].RejectionReason = "";
                var oModel = this.getView().getModel("OwnHouseAllowModel");
                oModel.setUseBatch(false);

                oModel.create("/HRAHeaderSet", this.Headerdata[0], {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().byId("idBtnApprove").setEnabled(true);
                        //         var oResponseHeader = response.headers["sap-message"];
                        //    var oResponseMessage = JSON.parse(oResponseHeader);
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
                this.Headerdata[0].Status = value;
                this.Headerdata[0].RejectionReason = rejecttxt;
                var oModel = this.getView().getModel("OwnHouseAllowModel");
                oModel.setUseBatch(false);
                oModel.create("/HRAHeaderSet", this.Headerdata[0], {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        //   var oResponseHeader = response.headers["sap-message"];
                        //   var oResponseMessage = JSON.parse(oResponseHeader);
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
            onPressAppr: function () {
                var value = "A";
                this.onUpdatedata(value);

            },
            onPressReject: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: 'Reject HRA - Own House Request',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject HRA - Own House Request',
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 40,
                            showExceededText: false,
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
