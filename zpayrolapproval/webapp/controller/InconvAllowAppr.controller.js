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

        return Controller.extend("zpayrolapproval.controller.InconvAllowAppr", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('InconvAllowAppr').attachPatternMatched(this._onObjectMatched, this);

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

                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");

                var InconvAllowCreateLocalMDL = new sap.ui.model.json.JSONModel();
                InconvAllowCreateLocalMDL.setData([]);
                this.getView().setModel(InconvAllowCreateLocalMDL, "InconvAllowCreateLocalMDL");
                this.Headerdata = [];
                this.getView().getModel("InconAllowModel").read("/HEADERSet(RequestId='" + ReqId + "',Pernr='" + PerId + "')", {

                    success: function (oData, response) {
                        this.Headerdata.push(oData);
                        this.getView().getModel("InconvAllowCreateLocalMDL").setData(oData);
                        var monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
                        var Month = monthNames[oData.Begda.getMonth()];
                        var year = oData.Begda.getFullYear();
                        var value = Month + "-" + year;
                        this.getView().byId("idAppMonth").setValue(value);
                        //  this.getView().getModel("InconvAllowCreateLocalMDL").setProperty("/RequestDate", value);
                        var filters = [];
                        //    filters.push(new sap.ui.model.Filter("ReqId", sap.ui.model.FilterOperator.EQ, req));
                        filters.push(new sap.ui.model.Filter("ReqId", sap.ui.model.FilterOperator.EQ, ReqId));
                        this.getView().getModel("InconAllowModel").read("/AttachmentSet", {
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
            onPressNavbutton: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Mainapproval");
            },
            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                window.open(obj.Uri);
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
            onPressAppr: function () {
                var value = "A";
                this.onUpdatedata(value);

            },
            onPressRejectcall: function (rejecttxt) {
                var that = this;
                sap.ui.core.BusyIndicator.show(0);
                this.getView().byId("idBtnReject").setEnabled(false);
                var value = "R";
                this.Headerdata[0].RequestStatus = value;
                this.Headerdata[0].RejectReason = rejecttxt;
                var oModel = this.getView().getModel("InconAllowModel");
                oModel.setUseBatch(false);
                oModel.create("/HEADERSet", this.Headerdata[0], {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        this.getView().byId("idBtnReject").setEnabled(true);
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
                        this.getView().byId("idBtnReject").setEnabled(true);
                        sap.m.MessageToast.show("Error");
                        var data = JSON.parse(error.responseText);
                        if (data) {
                            var Mssg = data.error.message.value;
                            that.onfunctionerror(Mssg);
                        }
                    }.bind(this)

                });
            },
            onUpdatedata: function (value) {
                var that = this;
                sap.ui.core.BusyIndicator.show(0);
                this.getView().byId("idBtnApprove").setEnabled(false);
                this.Headerdata[0].RequestStatus = value;
                this.Headerdata[0].RejectReason = "";
                var oModel = this.getView().getModel("InconAllowModel");
                oModel.setUseBatch(false);
                oModel.create("/HEADERSet", this.Headerdata[0], {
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
            onPressReject: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: 'Reject Inconvenience Allowance',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject Inconvenience Allowance',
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
