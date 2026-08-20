sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",

],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, Filter, FilterOperator, MessageBox) {
        "use strict";
        var thatV;
        return Controller.extend("zmdmcell.controller.EIF.eifOverview", {
            onInit: function () {
                thatV = this;
                this.branch = 'N';
                this.zone = 'N';
            },

            //Navigating to respective stage based on its Case Status (18.08.2023)

            onNavStage: function (oEvent) {
                debugger;
                var obj = oEvent.getSource().getBindingContext("oListModel").getObject(),
                    vNPf = obj.Pfid,
                    vNCaseID = obj.CaseId,
                    vNSemObj, vNAction;

                if (obj.CaseStatus === 'Contemplated' && obj.Uprn) { //Navigate to First stage
                    vNSemObj = 'DMCellAdvice1';
                    vNAction = 'create'
                    thatV._fnStage(vNPf, vNCaseID, vNSemObj, vNAction);
                } else if (obj.CaseStatus === 'Inquiry') { //Navigate to Inquiry stage
                    vNSemObj = 'DMCellRCIF';
                    vNAction = 'update'
                    thatV._fnStage(vNPf, vNCaseID, vNSemObj, vNAction);
                } else if (obj.CaseStatus === 'Case in Second Stage') { //Navigate to Second stage
                    vNSemObj = 'DMCellRCIF';
                    vNAction = 'dmcreate'
                    thatV._fnStage(vNPf, vNCaseID, vNSemObj, vNAction);
                } else if (obj.CaseStatus === 'Closed' && obj.Review_Flag === '') { //Navigate to Appeal stage
                    vNSemObj = 'DMCellAdvice1';
                    vNAction = 'display'
                    thatV._fnStage(vNPf, vNCaseID, vNSemObj, vNAction);
                } else if (obj.CaseStatus === 'Closed' && obj.Review_Flag === 'X') { //Navigate to Review stage
                    vNSemObj = 'DMCellAdvice1';
                    vNAction = 'manage'
                    thatV._fnStage(vNPf, vNCaseID, vNSemObj, vNAction);
                } else {
                    var sMessage = "Unable to proceed as the case is still in Employee Information Form";
                    var bCompact = !!thatV.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                    return;  
                }
            },

            _fnStage: function (vNPf, vNCaseID, vNSemObj, vNAction) {

                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");

                oCrossAppNavigator.isIntentSupported([vNSemObj + '-' + vNAction])

                    .done(function (aResponses) { })

                    .fail(function () { });

                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({

                    target: {

                        semanticObject: vNSemObj,
                        action: vNAction
                    },
                    params: {

                        "CaseId": vNCaseID, 
                        "Pernr": vNPf,


                    }

                }));

                var url = window.location.href.split('#')[0] + hash;

                sap.m.URLHelper.redirect(url, true);

            },
            //End Navigation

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

            //========= UAT - changes global search - START=========

            // ----------------case f4----------------

            onValueHelpCase: function (oEvent) {

                this.oValueHelpModel = this.getOwnerComponent().getModel();
                this._oValueHelpDialogCase = sap.ui.xmlfragment("EmpFrag2",
                    "zmdmcell.Fragment.CaseValueHelpEIF",
                    this
                );
                this.getView().addDependent(this._oValueHelpDialogCase);
                this.EmpInput = oEvent.getSource();

                // rowContextPathb = oEvent.getSource().getId();
                var spath = oEvent.getSource().getParent().sId;
                this._oValueHelpDialogCase.open();
            },

            onConfirmCase: function (oEvent) {
                var caseid;
                sap.ui.core.BusyIndicator.show(0);
                this.getView().byId("idglobalSearch").setValue("");
                var oModel = thatV.getView().getModel("EIFData");
                if (oEvent.getSource().getBindingContext() !== undefined) {
                    caseid = oEvent.getSource().getBindingContext().getProperty("CASE_ID");
                    var seletedPernr = oEvent.getSource().getBindingContext().getProperty("Pernr");

                    this.getView().byId("icid").setValue(caseid);
                    this.getView().byId("idglobalSearch").setValue(seletedPernr);
                    // this.getView().byId("icid").setValueState("None");
                    this._oValueHelpDialogCase.destroy();
                }

                else {
                    caseid = this.getView().byId("icid").getValue();
                    var seletedPernr = this.getView().byId("idglobalSearch").getValue();
                    sap.ui.core.BusyIndicator.hide(0);
                }
                if (seletedPernr === "" || seletedPernr === undefined) {
                    this.getView().byId("EmpForm").setVisible(false);
                    this.getView().byId("idCreateCase").setEnabled(false);
                    MessageBox.error("Please Enter PFID or Case ID");
                    sap.ui.core.BusyIndicator.hide(0);
                }

                else {

                    // this.getEmpDetails(seletedPernr);
                    this.getView().byId("EmpForm").setVisible(true);
                    this.getView().byId("idCreateCase").setEnabled(true);
                }
                this.getEmpDetails(seletedPernr);
                this.handleSearch(caseid, seletedPernr);
                
            },
            fnCancelCase: function () {
                this._oValueHelpDialogCase.destroy();
            },
            // onSearch function for F4
            onSearchCase1: function (oEvent) {
                var sValue = oEvent.getSource().getValue();
                var multipleFilter =
                    new sap.ui.model.Filter([
                        new sap.ui.model.Filter("CASE_CAT", sap.ui.model.FilterOperator.Contains, sValue),
                    ],
                        false);

                sap.ui.core.Fragment.byId("EmpFrag2", "idtable").getBinding("items").filter([multipleFilter]);


            },

            onSearchCase: function (oEvent) {
                var sValue = oEvent.getSource().getValue();
                var multipleFilter =
                    new sap.ui.model.Filter([
                        new sap.ui.model.Filter("CASE_ID", sap.ui.model.FilterOperator.Contains, sValue),
                    ],
                        false);

                sap.ui.core.Fragment.byId("EmpFrag2", "idtable").getBinding("items").filter([multipleFilter]);

            },
            //----------------------------------------

            //Event triggered on F4 of global input PFID is selected
            onGlobalSearchVHRequested: function (oEvent) {

                this.oValueHelpModel = thatV.getOwnerComponent().getModel("ValueHelpData");
                this._oValueHelpDialog = sap.ui.xmlfragment("EmpFrag",
                    "zmdmcell.Fragment.GlobalValueHelpEIF",
                    this
                );
                this.getView().addDependent(this._oValueHelpDialog);
                this.EmpInput = oEvent.getSource();
                this._oValueHelpDialog.open();
                this.CompanyCode = this.getView().byId("idglobalSearch").getValue();
                sap.ui.core.Fragment.byId("EmpFrag", "idSrchPf").setValue(this.CompanyCode);
                if (this.CompanyCode === "") {
                    this.CompanyCode = "*";
                }

                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='N',p_ZZONE='N')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });

            },

            //Event triggered on Search is utilized in F4 help
            onSearchVH: function (oEvent) {

                // var sValue = oEvent.getParameter("value");
                var sValue = oEvent.mParameters.query;
                this.CompanyCode = sValue;
                if (this.CompanyCode === "") {
                    this.CompanyCode = "*";
                }
                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });

            },


            //Event triggered on "OK" button of f4 help dialog is pressed for PFID
            onConfirm: function (oEvent) {
                sap.ui.core.BusyIndicator.show(0);
                this.getView().byId("icid").setValue("");
                if (oEvent.getSource().getBindingContext() !== undefined) {
                    var seletedPernr = oEvent.getSource().getBindingContext().getProperty("PERNR");
                    this.getView().byId("idglobalSearch").setValue(seletedPernr);
                    this._oValueHelpDialog.destroy();
                }

                else {
                    var seletedPernr = this.getView().byId("idglobalSearch").getValue();
                }

                if (seletedPernr === "" || seletedPernr === undefined) {
                    this.getView().byId("EmpForm").setVisible(false);
                    this.getView().byId("idCreateCase").setEnabled(false);
                    MessageBox.error("Please Enter PFID or Case ID");
                    sap.ui.core.BusyIndicator.hide(0);
                }

                else {
                    this.getEmpDetails(seletedPernr);
                    this.getView().byId("idCreateCase").setEnabled(true);

                }


            },

            getEmpDetails: function (seletedPernr) {
                this.getView().byId("EmpForm").setVisible(true);

                var aFilter = [];

                aFilter.push(new Filter("Pernr", FilterOperator.EQ, seletedPernr));

                thatV.getView().getModel("EIF").read("/GlobalSrchSet", {
                    filters: aFilter,
                    success: (thatV._fGetEmpDetailSuccess),
                    error: (thatV._fBackEndInvocationError)
                });


            },

            //Event triggered on cancel/close of F4 Dialog is pressed
            fnCancel: function () {
                this._oValueHelpDialog.destroy();
                this.CompanyCode = "*";
                this.branch = "N";
                this.zone = "N";
            },

            _fGetEmpDetailSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide(0);
                var EmpData = new sap.ui.model.json.JSONModel(oData.results[0]);
                thatV.getView().setModel(EmpData, "EmpData");
                var Pernr = oData.results[0].Pernr;
                thatV.handlePfid(Pernr);

            },

            // ========= End ===================



            handleSearch: function (caseid, seletedPernr) {
                sap.ui.core.BusyIndicator.show();
                var aFilter = [];
                // var sQuery = oEvent.getParameter("query");
                var index = caseid.indexOf("/");
                var sQuery = caseid.slice(0, index) + "-" + caseid.slice(index + 1)
                // var sQuery = caseid;
                if (sQuery) {
                    aFilter.push(new Filter("CaseId", FilterOperator.EQ, sQuery));
                }
                aFilter.push(new Filter("Pfid", FilterOperator.EQ, seletedPernr));
                thatV.getCaseList(aFilter);
            },

            handlePfid: function (Pernr) {
                sap.ui.core.BusyIndicator.show();
                var aFilter = [];
                //var sQuery = oEvent.getParameter("query");

                var sQuery = Pernr;

                //passing casid and PFID together --- UAT
                var caseid = this.getView().byId("icid").getValue();
                if (caseid !== "") {
                    var index = caseid.indexOf("/");
                    var sQueryCaseId = caseid.slice(0, index) + "-" + caseid.slice(index + 1)

                }
                else {
                    var sQueryCaseId = caseid;
                }

                if (sQuery) {
                    aFilter.push(new Filter("Pfid", FilterOperator.EQ, sQuery));
                    aFilter.push(new Filter("CaseId", FilterOperator.EQ, sQueryCaseId));
                }
                thatV.getCaseList(aFilter);
            },

            handleUprn: function (oEvent) {
                sap.ui.core.BusyIndicator.show();
                var aFilter = [];
                var sQuery = oEvent.getParameter("query");

                if (sQuery) {
                    aFilter.push(new Filter("Uprn", FilterOperator.EQ, sQuery));
                }
                thatV.getCaseList(aFilter);
            },
            getCaseList: function (aFilter) {
                thatV.getView().getModel("EIF").read("/UPRIDS", {
                    filters: aFilter,
                    success: (thatV._fGetCaseListSuccess),
                    error: (thatV._fBackEndInvocationError)
                });
            },
            _fGetCaseListSuccess: function (oData) {

                if (oData.results.length > 0) {
                    for (var i = 0; i < oData.results.length; i++) {
                        if (oData.results[i].ActionDisciplinary === "X") {
                            oData.results[i].ActionDisciplinary = "Yes"
                        }
                        else {
                            oData.results[i].ActionDisciplinary = "No"
                        }
                        if (oData.results[i].ActionAdmin === "X") {
                            oData.results[i].ActionAdmin = "Yes"
                        }
                        else {
                            oData.results[i].ActionAdmin = "No"
                        }
                    }
                }
                var oListModel = new sap.ui.model.json.JSONModel(oData.results);
                thatV.getView().setModel(oListModel, "oListModel");

                sap.ui.core.BusyIndicator.hide();
            },
            onDisplayCase: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("oListModel").getObject();
                // thatV.getView().getModel("oGlobalModel").setProperty("/CaseId", obj.CaseId);
                if (obj.CaseId !== "") {
                    var index = obj.CaseId.indexOf("/");
                    var caseidVal = obj.CaseId.slice(0, index) + "-" + obj.CaseId.slice(index + 1);
                }
                else {
                    var caseidVal = "";
                }

                //fomratting uprn 
                if (obj.Uprn !== "") {
                    var uprnV = obj.Uprn.split("/")[0] + "-" + obj.Uprn.split("/")[1] + "-" + obj.Uprn.split("/")[2] + "-" + obj.Uprn.split("/")[3] + "-" + obj.Uprn.split("/")[4] + "-" + obj.Uprn.split("/")[5] + "-" + obj.Uprn.split("/")[6];

                } else {
                    var uprnV = "";
                }
                thatV.getOwnerComponent().getRouter().navTo("eifView", {
                    CaseId: caseidVal,
                    QueueRefNo: obj.QueueRefNo,
                    Uprn: uprnV,
                    Pfid: obj.Pfid,
                    AdminRefNo: obj.AdminRefNo,
                    newform: 'n'

                });
            },
            // _fBackEndInvocationError: function (oError, response) {
            //     sap.ui.core.BusyIndicator.hide();
            //     var sMsg;
            //     if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
            //         sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;
            //     } else {
            //         sMsg = response.responseText;
            //     }
            //     MessageBox.error(sMsg);
            // },
               //Error call fn
               _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;

                try {
                    if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                        sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                    } else {
                        sMsg = oData.responseText;
                    }
                } catch (error) {
                    sMsg = oData.responseText;

                }
                sap.m.MessageBox.error(sMsg);
                
            },
            onCreateForm: function () {
                var caseid = this.getView().byId("icid").getValue();
                if (caseid !== "") {
                    var index = caseid.indexOf("/");
                    var caseidVal = caseid.slice(0, index) + "-" + caseid.slice(index + 1);
                }
                else {
                    var caseidVal = "";
                }

                thatV.getOwnerComponent().getRouter().navTo("eifView", {
                    CaseId: caseidVal,
                    QueueRefNo: '',
                    Uprn: '',
                    Pfid: this.getView().byId("idPfidEmpDetail").getValue(),
                    AdminRefNo: '',
                    newform: 'y'
                });

            },


            handleSearch1: function () {
                var Caseid = this.getView().byId("idSearchCase").getValue();
                var qNo;
                var uno = this.getView().byId("idSearchUprn").getValue();
                var pfid = this.getView().byId("idSearchPFID").getValue();


                sap.ui.core.BusyIndicator.show(0);
                ///UPRIDS?$filter=CaseId eq '" + Caseid + "' and QueueRefNo eq '' and Uprn eq '" + uno + "'  and Pfid eq '" + pfid + "'"
                this.getView().getModel("EIF").read("/UPRIDS?$filter=CaseId eq '" + Caseid + "' and QueueRefNo eq '' and Uprn eq '" + uno + "'  and Pfid eq '" + pfid + "'", {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        var oListModel = new sap.ui.model.json.JSONModel(oData);
                        oListModel.setDefaultBindingMode("TwoWay");
                        this.getView().setModel(oListModel, "oListModel");
                    }.bind(this),
                    error: function (oError, response) {
                        sap.ui.core.BusyIndicator.hide(0);
                        if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                            sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                        } else {
                            var sMsg = $(oError.responseText).find('message').first().text();
                        }
                        sap.m.MessageBox.error(sMsg);
                    }.bind(this)
                });
            },
            // onCreateForm:function()
            // {
            //     var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            //     oRouter.navTo("eifView", {
            //        // Reqid: Reqid,
            //      });

            // },
            fnhandleLinkPress: function () {
                // var Reqid =this.getView().getModel("MainAppModel").oData.Reqid;
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("eifView", {
                    // Reqid: Reqid,
                });

            },
            onSearch: function () {
                // var icaseid = this.getView().byId("icaseId").getValue();
                //    var iuprn = this.getView().byId("iuprn").getValue();
                //    var ipfId = this.getView().byId("ipfId").getValue();

                this.getView().byId("tQrntable").setVisible(true);
            }
        });
    });
