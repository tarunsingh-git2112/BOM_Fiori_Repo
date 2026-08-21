sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/m/UploadCollectionParameter",
    "sap/m/upload/Uploader",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, Dialog, Label, Text, TextArea, Button, MobileLibrary, UploadCollectionParameter, Filter, FilterOperator) {
        "use strict";
        var that;
        return Controller.extend("zpayrolapproval.controller.MidacAppr", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('MidacAppr').attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function (oEvent) {
                that = this;
                if (sap.ui.getCore().getModel("OgolbelModel")) {
                    var Data = sap.ui.getCore().getModel("OgolbelModel").getData();
                    var ReqId = Data[0].RequestId;
                    var PerId = Data[0].PfNo;
                    this.ReqId = ReqId;
                    this.PerId = PerId;
                }
                this.Headerdata = [];
                var midAcadCreateLocalMDL = new sap.ui.model.json.JSONModel();
                midAcadCreateLocalMDL.setData([]);
                this.getView().setModel(midAcadCreateLocalMDL, "midAcadCreateLocalMDL");

                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                that.getView().setModel(AttachModel, "AttachModel");

                this.getView().getModel("MidAcdAllowModel").read("/MidSet(RequestId='" + ReqId + "',Pernr='" + PerId + "')", {

                    success: function (oData, response) {
                        this.Headerdata.push(oData);
                        this.getView().getModel("midAcadCreateLocalMDL").setData(oData);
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
                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("ReqId", sap.ui.model.FilterOperator.EQ, ReqId));

                this.getView().getModel("MidAcdAllowModel").read("/AttachmentSet()", {
                    filters: aFilters,
                    success: (that._fGetAttachmentSetSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            //Attachment
            _fGetAttachmentSetSuccess: function (oData) {
                // var that = this;
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("AttachModel").setData(oData.results);
                that.getView().getModel("AttachModel").updateBindings();
            },


            _fBackEndInvocationError: function (oError, response) {
                try {
                    sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                } catch (e) {
                    var sMsg = $(oError.responseText).find('message').first().text();
                };
                sap.m.MessageBox.error(sMsg);
            },

            onPressNavbutton: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Mainapproval");
            },

            onfunctionerror: function (mesg) {
                var that = this;
                // debugger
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

            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                window.open(obj.Uri);
            },

            onPressAppr: function () {
                var value = "A";
                this.onUpdatedata(value);

            },
            onUpdatedata: function (value) {
                var that = this;
                var ReqId = this.ReqId;
                var PerId = this.PerId;
                sap.ui.core.BusyIndicator.show();
                this.getView().byId("idBtnApprove").setEnabled(false);
                this.Headerdata[0].ClaimStatus = value;
                this.Headerdata[0].RejectReason = "";
                var oModel = this.getView().getModel("MidAcdAllowModel");
                oModel.setUseBatch(false);
                oModel.update("/MidSet(RequestId='" + ReqId + "',Pernr='" + PerId + "')", this.Headerdata[0], {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().byId("idBtnApprove").setEnabled(true);
                        //         var oResponseHeader = response.headers["sap-message"];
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
                var ReqId = this.ReqId;
                var PerId = this.PerId;
                sap.ui.core.BusyIndicator.show();
                var value = "R";
                this.Headerdata[0].ClaimStatus = value;
                this.Headerdata[0].RejectReason = rejecttxt;
                var oModel = this.getView().getModel("MidAcdAllowModel");
                oModel.setUseBatch(false);
                oModel.update("/MidSet(RequestId='" + ReqId + "',Pernr='" + PerId + "')", this.Headerdata[0], {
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
            onPressReject: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: 'Reject Mid Academic Allowance',
                    type: 'Message',
                    content: [
                        new Label({
                            text: 'Reject Mid Academic Allowance',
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
