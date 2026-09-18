sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/json/JSONModel"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, Filter, FilterOperator, JSONModel) {
        "use strict";
        var that, TravelLocalMDL, ApprlistModel, sPernr_appr;

        return Controller.extend("ztrmgtapp.controller.RequestView", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('RequestView').attachPatternMatched(this._onObjectMatched, this);

                this.oInputReq = this.getValue("idInpReq");
                this.oInputEmp = this.getValue("idInpEmp");
                this.oInputName = this.getValue("idInpName");
                this.oSelectRequestType = this.getSelect("idSelType");

                this.aKeys = [
                    "Reqid", "Pernr", "Ename", "Rqtxt"
                ];
            },

            getSelect: function (sId) {
                return this.getView().byId(sId);
            },
            getValue: function (sId) {
                return this.getView().byId(sId);
            },

            _onObjectMatched: function () {
                that = this;

                //Header Model
                TravelLocalMDL = new JSONModel([]);
                this.getView().setModel(TravelLocalMDL, "TravelLocalMDL");
                TravelLocalMDL.setSizeLimit("9000");

                //Pending List Model
                var sEmptyUC = [];
                ApprlistModel = new JSONModel([]);
                ApprlistModel.setData(sEmptyUC);
                this.getView().setModel(ApprlistModel, "ApprlistModel");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr_appr = fnGetuser.substring(2);
                
                //sPernr_appr = "30745";
                // sPernr_appr = "28332";
                // sPernr_appr = "22937";
                // sPernr_appr = "27751";
                // sPernr_appr = "24301";
                // sPernr_appr = "13907";
                // sPernr_appr = "91017543";
                
                var oBackEndModel = this.getOwnerComponent().getModel("ApproverList");
                sap.ui.core.BusyIndicator.show();

                //Displaying Header details
                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr_appr + "',OtherPernr='')", {
                    success: (that._fGetRequestHeaderSuccess),
                    error: (that._fBackEndInvocationError)
                });

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr_appr));

                //Pending List
                oBackEndModel.read("/ApproverListSet()", {
                    // filters: aFilters,
                    success: (that._fGetPendingListSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            //Header
            _fGetRequestHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("TravelLocalMDL").setData(oData);

                //Removing intial zeros from PF in Header 
                var HeaderPF = that.getView().getModel("TravelLocalMDL").getProperty("/Pernr");
                // var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("TravelLocalMDL").setProperty("/Pernr", HeaderPF);
            },

            //Pending List
            _fGetPendingListSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("ApprlistModel").setData(oData.results);
                that.getView().getModel("ApprlistModel").updateBindings();
                // var oTable = that.getView().byId("idTable1");
                // oTable.setModel(that.getView().getModel("ApprlistModel"));
                // oTable.bindRows("/");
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

            //action of pending item
            onPress: function (oEvent) {
                var Obj = oEvent.getSource().getBindingContext("ApprlistModel").getObject(),
                    RequestId = Obj.Reqid,
                    PfNo = Obj.Pernr,
                    RequestType = Obj.Reqty,
                    oRouter = sap.ui.core.UIComponent.getRouterFor(this);

                if (RequestType == "R") {
                    oRouter.navTo("Request", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                }
                else if (RequestType == "A") {
                    oRouter.navTo("Advance", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                }
                else if (RequestType == "C") {
                    oRouter.navTo("RequestClaimAppr", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                }

            },

            onLiveSearchTable: function (oEvent) {
                var bFilter = [];
                var orFilter = [];

                if (oEvent) {
                    var sValue = oEvent.getParameters().newValue.trim();
                } else {
                    var sValue = this.getView().byId("idlivesearch").getValue();
                }

                orFilter.push(new sap.ui.model.Filter("Reqid", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("Ename", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("Rqtxt", sap.ui.model.FilterOperator.Contains, sValue));
                // orFilter.push(new sap.ui.model.Filter("Erdat", sap.ui.model.FilterOperator.Contains, sValue));
                // orFilter.push(new sap.ui.model.Filter("SaDate", sap.ui.model.FilterOperator.Contains, sValue));
                orFilter.push(new sap.ui.model.Filter("StatusText", sap.ui.model.FilterOperator.Contains, sValue));

                bFilter.push(new sap.ui.model.Filter(orFilter, false));
                
                if (sValue) {

                    this.getView().byId("idApprTable").getBinding("rows").filter(bFilter);

                } else {

                    this.getView().byId("idApprTable").getBinding("rows").filter([]);
                    this.getView().getModel("ApprlistModel").setData([]);
                    this.getView().getModel("ApprlistModel").refresh();

                    var oBackEndModel = this.getOwnerComponent().getModel("ApproverList");
                    sap.ui.core.BusyIndicator.show();

                    var cfilters = [];
                    cfilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr_appr));

                    //Pending List
                    oBackEndModel.read("/ApproverListSet()", {
                        filters: cfilters,
                        success: (that._fGetPendingListSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                }

            },

            onSelectChange: function () {
                var aCurrentFilterValues = [];

                aCurrentFilterValues.push(this.getEnteredText(this.oInputReq));
                aCurrentFilterValues.push(this.getEnteredText(this.oInputEmp));
                aCurrentFilterValues.push(this.getEnteredText(this.oInputName));
                aCurrentFilterValues.push(this.getSelectedItemText(this.oSelectRequestType));



                this.filterTable(aCurrentFilterValues);
            },
            getSelectedItemText: function (oSelect) {
                return oSelect.getSelectedItem() ? oSelect.getSelectedItem().getKey() : "";
            },

            getEnteredText: function (oSelect) {
                return oSelect.getValue() ? oSelect.getValue() : "";
            },

            filterTable: function (aCurrentFilterValues) {
                this.getTableItems().filter(this.getFilters(aCurrentFilterValues));

            },
            getTableItems: function () {
                return this.getTable().getBinding("items");
            },
            getTable: function () {
                return this.getView().byId("idApprTable");
            },

            getFilters: function (aCurrentFilterValues) {
                this.aFilters = [];
                this.aFilters = this.aKeys.map(function (sCriteria, i) {
                    if (i != undefined || i != "") {
                        return new Filter(sCriteria, FilterOperator.Contains, aCurrentFilterValues[i]);
                    }
                });
                return this.aFilters;
            },

            onChangeReqID: function () {
                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                var reqid = this.getValue("idInpReq");
                var cfilters = [];
                cfilters.push(new sap.ui.model.Filter("Reqid", sap.ui.model.FilterOperator.EQ, reqid));

                //Pending List
                oBackEndModel.read("/ApprovalListSet()", {
                    filters: cfilters,
                    success: (that._fGetPendingListSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            onChangeEmpID: function () {
                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                var Pernr = this.getValue("idInpEmp")._lastValue;
                var cfilters = [];
                cfilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, Pernr));

                //Pending List
                oBackEndModel.read("/ApprovalListSet()", {
                    filters: cfilters,
                    success: (that._fGetPendingListSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            onChangeEmpName: function () {
                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                var Name = this.getValue("idInpName");
                var cfilters = [];
                cfilters.push(new sap.ui.model.Filter("Ename", sap.ui.model.FilterOperator.EQ, Name));

                //Pending List
                oBackEndModel.read("/ApprovalListSet()", {
                    filters: cfilters,
                    success: (that._fGetPendingListSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            onChangeStatusType: function () {
                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                var Name = this.getValue("idInpName");
                var cfilters = [];
                cfilters.push(new sap.ui.model.Filter("Ename", sap.ui.model.FilterOperator.EQ, Name));

                //Pending List
                oBackEndModel.read("/ApprovalListSet()", {
                    filters: cfilters,
                    success: (that._fGetPendingListSuccess),
                    error: (that._fBackEndInvocationError)
                });
            }


        });
    });
