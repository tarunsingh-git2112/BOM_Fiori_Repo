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

        return Controller.extend("zpayrolapproval.controller.HRARentAppr", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('HRARentAppr').attachPatternMatched(this._onObjectMatched, this);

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
                // this.ReqId = ReqId;
                var ATypeModel = new sap.ui.model.json.JSONModel();
                var Localdata = {
                    "Data": [{
                        "text": "HRA on Rent Receipt",
                        "key": "1"
                    }, {
                        "text": "Bank Quarter",
                        "key": "2"
                    }, {
                        "text": "Leased Quarter",
                        "key": "5"
                    }, {
                        "text": "HRA Flat Rate",
                        "key": "A"
                    }

                    ]
                };
                ATypeModel.setData(Localdata);
                this.getView().setModel(ATypeModel, "ATypeModel");

                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");

                var RentReceiptHRACreateLocalMDL = new sap.ui.model.json.JSONModel();
                RentReceiptHRACreateLocalMDL.setData([]);
                this.getView().setModel(RentReceiptHRACreateLocalMDL, "RentReceiptHRACreateLocalMDL");

                var SubscriptionTabModel = new sap.ui.model.json.JSONModel();
                SubscriptionTabModel.setData([]);
                this.getView().setModel(SubscriptionTabModel, "SubscriptionTabModel");

                this.Headerdata = [];
                var VisibleModel = new sap.ui.model.json.JSONModel();
                VisibleModel.setData([]);
                this.getView().setModel(VisibleModel, "VisibleModel");


                this.getView().getModel("HRARentAllowModel").read("/HRAHEADERSet(RequestId='" + ReqId + "',Pernr='" + PerId + "')", {

                    success: function (oData, response) {
                        // debugger;
                        this.Headerdata.push(oData);
                        if (oData.AccomType === "1") {
                            this.getView().getModel("VisibleModel").setProperty("/visible", true);
                        } else {
                            this.getView().getModel("VisibleModel").setProperty("/visible", false);
                        }
                        if (oData.CityCatg === "1") {
                            this.getView().byId("idcitycat").setValue("Metro");
                        } else {
                            this.getView().byId("idcitycat").setValue("Non-Metro");
                        }
                        this.getView().byId("_IDGenLabel4").setText("A = (Basic+ PQP)* " + oData.Percentage + "%");
                        this.getView().getModel("RentReceiptHRACreateLocalMDL").setData(oData);

                        var filters = [];
                        //var req = "HRA2022033114085300025801";
                        //  filters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, req));
                        filters.push(new sap.ui.model.Filter("RequestId", sap.ui.model.FilterOperator.EQ, this.ReqId));
                        // filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, this.PerId));
                        this.getView().getModel("HRARentAllowModel").read("/AttachmentSet", {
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
            },
            onPressNavbutton: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Mainapproval");
            },
            onUpdatedata: function (value) {
                var that = this;
                var ReqId = this.ReqId;
                var PerId = this.PerId;
                sap.ui.core.BusyIndicator.show(0);
                this.getView().byId("idBtnApprove").setEnabled(false);
                this.Headerdata[0].Status = value;
                this.Headerdata[0].RejectReason = "";
                var oModel = this.getView().getModel("HRARentAllowModel");
                oModel.setUseBatch(false);

                oModel.create("/HRAHEADERSet", this.Headerdata[0], {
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
                this.getView().byId("idBtnReject").setEnabled(false);
                sap.ui.core.BusyIndicator.show(0);
                var value = "R";
                this.Headerdata[0].Status = value;
                this.Headerdata[0].RejectReason = rejecttxt;
                var oModel = this.getView().getModel("HRARentAllowModel");
                oModel.setUseBatch(false);
                oModel.create("/HRAHEADERSet", this.Headerdata[0], {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().byId("idBtnReject").setEnabled(true);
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
                        that.getView().byId("idBtnReject").setEnabled(true);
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
                    title: 'Reject HRA Request',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject HRA Request',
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
