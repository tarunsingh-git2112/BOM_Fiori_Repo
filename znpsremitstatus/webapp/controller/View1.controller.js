sap.ui.define([
    "sap/ui/core/mvc/Controller"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller) {
        "use strict";

        return Controller.extend("znpsremitstatus.controller.View1", {
            onInit: function () {

                var oModel = new sap.ui.model.json.JSONModel();
                this.getView().setModel(oModel, "NpsRemittanceModel");

                // URL Restrictions for out of BOM Network
                var url = window.location.href.split('#')[0];
                if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
                        title: "Error",
                    });
                    this.getView().byId("idApply").setVisible(false);

                    return;
                }
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    if (fnGetuser !== "DEFAULT_USER") {
                        this.PfNo = fnGetuser.substring(2, 7);

                    }
                    else {
                        this.PfNo = "37514";
                        //   "37507";

                        // "14295";
                        // "25265";
                    }
                }
                else {
                    this.PfNo = "37514";
                    // "15440";

                }

                this.payperriod = "";

                sap.ui.core.BusyIndicator.show();

                this.getOwnerComponent().getModel().read("/RemDataSet(Pernr='" + this.PfNo + "',PayPeriod='" + this.payperriod + "')", {

                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        this.getView().getModel("NpsRemittanceModel").setProperty("/", oData);
                        this.getView().getModel("NpsRemittanceModel").refresh(true);
                        var oJsonModel = new sap.ui.model.json.JSONModel({
                            myMonthYear: Date.parse(new Date().getMonth() + 1 + "/" + new Date().getFullYear()),
                            maxDate: new Date(),
                            minDate: new Date(oData.DtOfJoin),
                        });
                        this.getView().byId("idPFNo").setModel(oJsonModel);

                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                var oMes = JSON.parse(error.responseText).error.message.value;
                            }
                        }
                        sap.m.MessageBox.error(oMes);
                        //   this.getView().byId("idCancel").setVisible(false);
                        //   this.getView().byId("idSubmit").setVisible(false);
                    }.bind(this)
                });
            },
            onBeforeRendering: function () {
                var that = this;
                that.getView().byId("idPFNo").addStyleClass('disbalekb');

            },
            fnPfChange: function () {
                debugger;
                if (this.getView().byId("idPFNo").getValue() === "") {
                    sap.m.MessageBox.error("Please select Pay Period");
                } else {
                    this.payperriod = this.getView().byId("idPFNo").getValue().split("/")[1] + "" + this.getView().byId("idPFNo").getValue().split("/")[0];

                    sap.ui.core.BusyIndicator.show();

                    this.getOwnerComponent().getModel().read("/RemDataSet(Pernr='" + this.PfNo + "',PayPeriod='" + this.payperriod + "')", {

                        success: function (oData, response) {
                            sap.ui.core.BusyIndicator.hide();
                            this.getView().getModel("NpsRemittanceModel").setProperty("/", oData);
                            this.getView().getModel("NpsRemittanceModel").refresh(true);
                            this.getView().byId("IdObjectPageLayout").setVisible(true);
                            this.getView().byId("idPfDetails").setVisible(true);
                            this.getView().byId("idEdit").setVisible(true);
                            this.getView().byId("idApply").setVisible(false);
                            this.getView().byId("idPFNo").setEditable(false);
                        }.bind(this),
                        error: function (error, response) {
                            sap.ui.core.BusyIndicator.hide();
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    var oMes = JSON.parse(error.responseText).error.message.value;
                                }
                            }
                            sap.m.MessageBox.error(oMes);
                            this.getView().byId("IdObjectPageLayout").setVisible(true);
                            this.getView().byId("idPfDetails").setVisible(false);
                            this.getView().byId("idEdit").setVisible(false);
                            this.getView().byId("idApply").setVisible(true);
                            this.getView().byId("idPFNo").setEditable(true);
                            //   this.getView().byId("idCancel").setVisible(false);
                            //   this.getView().byId("idSubmit").setVisible(false);
                        }.bind(this)
                    });

                }

                //   }

            },
            onPressEdit: function () {
                this.getView().byId("idApply").setVisible(true);
                this.getView().byId("idEdit").setVisible(false);
                this.getView().byId("idPFNo").setEditable(true);
            }


        });
    });
