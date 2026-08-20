sap.ui.define([
    "zcomplapprove/controller/BaseController",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
    "zcomplapprove/model/formatter",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, Dialog, Label, Text, TextArea, Button, MobileLibrary, Filter, FilterOperator, MessageBox, formatter) {
        "use strict";
        var that, Cmpno, Appty, Mode, sPernr, aFilter;

        return BaseController.extend("zcomplapprove.controller.Home", {
            f: formatter,
            onInit: function () {
                that = this;
                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);
                //  sPernr = "20150";
                this.getOwnerComponent().getRouter().getRoute('Home').attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function () {
                var url = window.location.href.split('#')[0];
                if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
                        title: "Error",
                    });
                    this.getView().byId("idSearchRTI").setVisible(false);
                    this.getView().byId("idCombStatus").setVisible(false);
                    this.getView().byId("idCombMode").setVisible(false);
                    this.getView().byId("idHRMSection").setVisible(false);
                    return;
                }

                // this.getData();
                aFilter = [];
                this.handleSearchRTI();
            },
            handleSearchRTI: function () {
                sap.ui.core.BusyIndicator.show(0);
                aFilter = [];
                var squery = this.getView().byId("idSearchRTI").getValue();
                if (squery !== "") {
                    aFilter.push(new Filter("Cmpno", FilterOperator.Contains, squery));
                }

                this.getData(aFilter);
            },

            handleSearchType: function () {
                sap.ui.core.BusyIndicator.show(0);
                aFilter = [];
                var squery = this.getView().byId("idCombType").getSelectedKeys();
                if (squery.length > 0) {
                    for (var i = 0; i < squery.length; i++) {
                        aFilter.push(new Filter("ApplType", FilterOperator.EQ, squery[i]));
                    }

                }
                this.getData(aFilter);
            },

            handleSearchStatus: function () {
                sap.ui.core.BusyIndicator.show(0);
                aFilter = [];
                var squery = this.getView().byId("idCombStatus").getSelectedKeys();
                if (squery.length > 0) {
                    for (var i = 0; i < squery.length; i++) {
                        aFilter.push(new Filter("StatusCode", FilterOperator.EQ, squery[i]));
                    }

                }
                this.getData(aFilter);
            },
            handleSearchMode: function () {
                sap.ui.core.BusyIndicator.show(0);
                aFilter = [];
                var squery = this.getView().byId("idCombMode").getSelectedKeys();
                if (squery.length > 0) {
                    for (var i = 0; i < squery.length; i++) {
                        aFilter.push(new Filter("Zmode", FilterOperator.EQ, squery[i]));
                    }

                }
                this.getData(aFilter);

            },
            handleSearchSection: function () {
                sap.ui.core.BusyIndicator.show(0);
                aFilter = [];
                var squery = this.getView().byId("idHRMSection").getSelectedKeys();
                if (squery.length > 0) {
                    for (var i = 0; i < squery.length; i++) {
                        aFilter.push(new Filter("HRMSection", FilterOperator.EQ, squery[i]));
                    }

                }
                this.getData(aFilter);
            },

            getData: function (aFilter) {
                this.getView().getModel().read("/ComplaintSet", {
                    filters: aFilter,
                    success: (this._fGetCaseListSuccess),
                    error: (this._fBackEndInvocationError)
                });
            },
            _fGetCaseListSuccess: function (oData) {

                sap.ui.core.BusyIndicator.hide();

                var oListModel = new sap.ui.model.json.JSONModel(oData.results);
                that.getView().setModel(oListModel, "oListModel");
                sap.ui.core.BusyIndicator.hide();
            },
            _fBackEndInvocationError: function (oError, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = response.responseText;
                }
                MessageBox.error(sMsg);
            },
            onPressCreate: function (oEvent) {
                Appty = "01";
                Cmpno = "";
                this.getOwnerComponent().getRouter().navTo("CreateReq", {
                    Cmpno: Cmpno,
                    Appty: Appty
                });


            },

            onDisplayComplaint: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("oListModel").getObject();
                Cmpno = obj.Cmpno;
                Appty = obj.ApplType;
                Mode = obj.Zmode;
                if (!Cmpno) {
                    Cmpno = "";
                } else {
                    Cmpno = obj.Cmpno.split("/")[0] + "-" + obj.Cmpno.split("/")[1] + "-" + obj.Cmpno.split("/")[2] + "-" + obj.Cmpno.split("/")[3];
                }
                if (Appty === "01") {
                    this.getOwnerComponent().getRouter().navTo("CreateReq", {
                        Cmpno: Cmpno,
                        Appty: Appty,
                        Mode: Mode
                    });
                    this.getView().byId("idHRMSection").setSelectedKeys("");
                    this.getView().byId("idCombMode").setSelectedKeys("");
                    this.getView().byId("idCombStatus").setSelectedKeys("");
                    this.getView().byId("idCombType").setSelectedKeys("");
                } else if (Appty === "02") {
                    this.getOwnerComponent().getRouter().navTo("FirstAppeal", {
                        Cmpno: Cmpno,
                        Appty: Appty,
                        Mode: Mode
                    });

                } else if (Appty === "03") {
                    this.getOwnerComponent().getRouter().navTo("SecondAppeal", {
                        Cmpno: Cmpno,
                        Appty: Appty,
                        Mode: Mode

                    });

                } else if (Appty === "04") {
                    this.getOwnerComponent().getRouter().navTo("ThirdAppeal", {
                        Cmpno: Cmpno,
                        Appty: Appty,
                        Mode: Mode
                    });

                }
            },
            onPressHistory: function () {
                this.getOwnerComponent().getRouter().navTo("History");
            },
            onChangeFilters: function () {
                sap.ui.core.BusyIndicator.show();
                var oSelapplType = that.getView().byId("idCombType").getSelectedKeys();
                // var oSelapplStatus = that.getView().byId("idCombStatus").getSelectedKeys();
                var oSelapplMode = that.getView().byId("idCombMode").getSelectedKeys();
                var oSelapplTypelength = oSelapplType.length;
                // var oSelapplStatuslength = oSelapplStatus.length;
                var oSelapplModelength = oSelapplMode.length;
                var ocompno = that.getView().byId("idInpCmp").getValue();

                if (oSelapplTypelength != 0 || oSelapplModelength != 0 || ocompno != "") {
                    var aFiltersNew = [];
                    if (ocompno != "") {
                        aFiltersNew.push(new sap.ui.model.Filter("Cmpno", sap.ui.model.FilterOperator.Contains, ocompno));
                    }
                    if (oSelapplTypelength != 0) {
                        if (oSelapplType[0] != "" && oSelapplTypelength === 1) {
                            aFiltersNew.push(new sap.ui.model.Filter("ApplType", sap.ui.model.FilterOperator.EQ, oSelapplType[0]));
                        } else if (oSelapplType[0] != "" && oSelapplTypelength === 2) {
                            aFiltersNew.push((new sap.ui.model.Filter("ApplType", sap.ui.model.FilterOperator.EQ, oSelapplType[0])), (new sap.ui.model.Filter("ApplType", sap.ui.model.FilterOperator.EQ, oSelapplType[1])));
                        } else if (oSelapplType[0] != "" && oSelapplTypelength === 3) {
                            aFiltersNew.push((new sap.ui.model.Filter("ApplType", sap.ui.model.FilterOperator.EQ, oSelapplType[0])), (new sap.ui.model.Filter("ApplType", sap.ui.model.FilterOperator.EQ, oSelapplType[1])), (new sap.ui.model.Filter("ApplType", sap.ui.model.FilterOperator.EQ, oSelapplType[2])));
                        } else if (oSelapplType[0] != "" && oSelapplTypelength === 4) {
                            aFiltersNew.push((new sap.ui.model.Filter("ApplType", sap.ui.model.FilterOperator.EQ, oSelapplType[0])), (new sap.ui.model.Filter("ApplType", sap.ui.model.FilterOperator.EQ, oSelapplType[1])), (new sap.ui.model.Filter("ApplType", sap.ui.model.FilterOperator.EQ, oSelapplType[2]), (new sap.ui.model.Filter("ApplType", sap.ui.model.FilterOperator.EQ, oSelapplType[3]))));
                        }
                    }
                    if (oSelapplModelength != 0) {
                        if (oSelapplMode[0] != "" && oSelapplModelength === 1) {
                            aFiltersNew.push(new sap.ui.model.Filter("Zmode", sap.ui.model.FilterOperator.EQ, oSelapplMode[0]));
                        } else if (oSelapplMode[0] != "" && oSelapplModelength === 2) {
                            aFiltersNew.push((new sap.ui.model.Filter("Zmode", sap.ui.model.FilterOperator.EQ, oSelapplMode[0])), (new sap.ui.model.Filter("Zmode", sap.ui.model.FilterOperator.EQ, oSelapplMode[1])));
                        }
                    }
                    // if (oSelapplStatuslength != 0) {
                    //     if (oSelapplStatus[0] != "" && oSelapplStatuslength === 1) {
                    //         aFiltersNew.push(new sap.ui.model.Filter("StatusCode", sap.ui.model.FilterOperator.EQ, oSelapplStatus[0]));
                    //     } else if (oSelapplStatus[0] != "" && oSelapplStatuslength === 2) {
                    //         aFiltersNew.push((new sap.ui.model.Filter("StatusCode", sap.ui.model.FilterOperator.EQ, oSelapplStatus[0])), (new sap.ui.model.Filter("StatusCode", sap.ui.model.FilterOperator.EQ, oSelapplStatus[1])));
                    //     } else if (oSelapplStatus[0] != "" && oSelapplStatuslength === 3) {
                    //         aFiltersNew.push((new sap.ui.model.Filter("StatusCode", sap.ui.model.FilterOperator.EQ, oSelapplStatus[0])), (new sap.ui.model.Filter("StatusCode", sap.ui.model.FilterOperator.EQ, oSelapplStatus[1])), (new sap.ui.model.Filter("StatusCode", sap.ui.model.FilterOperator.EQ, oSelapplStatus[2])));
                    //     } else if (oSelapplStatus[0] != "" && oSelapplStatuslength === 4) {
                    //         aFiltersNew.push((new sap.ui.model.Filter("StatusCode", sap.ui.model.FilterOperator.EQ, oSelapplStatus[0])), (new sap.ui.model.Filter("StatusCode", sap.ui.model.FilterOperator.EQ, oSelapplStatus[1])), (new sap.ui.model.Filter("StatusCode", sap.ui.model.FilterOperator.EQ, oSelapplStatus[2]), (new sap.ui.model.Filter("StatusCode", sap.ui.model.FilterOperator.EQ, oSelapplStatus[3]))));
                    //     }
                    // }
                    var oBackEndModel = that.getOwnerComponent().getModel();
                    oBackEndModel.read("/ComplaintSet()", {
                        filters: aFiltersNew,
                        success: (that.fgetRequestSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                } else {
                    sap.ui.core.BusyIndicator.hide();
                    this.getData();
                }
            },
            fgetRequestSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oListModel").setData(oData.results);

            },
        });
    });
