sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel) {
        "use strict";
        return Controller.extend("zpayrolapproval.controller.TaxDecl", {
            onInit: function () {
               
                that = this;
                this.getOwnerComponent().getRouter().getRoute("TaxDecl").attachPatternMatched(this._onObjectMatched, that);
                this._oView = that.getView();
                this._oComponent = sap.ui.component(sap.ui.core.Component.getOwnerIdFor(this._oView));
                this._oModel = this._oComponent.getModel();
                this._oResourceBundle = this._oComponent.getModel("i18n").getResourceBundle();
                var lang = this._oComponent.getModel("i18n");
                sap.ui.getCore().setModel(lang, "i18n");

                // // json files for attachment

                // var oAttModelHdr = new sap.ui.model.json.JSONModel(); //
                // oAttModelHdr.loadData("model/Attachment/data.json","",false);
                var oAttModelHdr = this.getOwnerComponent().getModel("Attachment");
                var uplContHdr = this.getView().byId("fAttColHdr");
                this.getView().byId("fAttColHdrC").setModel(oAttModelHdr, "AttModel");
                this.getView().byId("fAttColHdrTab4").setModel(oAttModelHdr, "AttModel");
                uplContHdr.setModel(oAttModelHdr, "AttModel");
                that.getView().byId("fAttColHdr").setUploadEnabled(false);
                that.getView().byId("fAttColHdrC").setUploadEnabled(false);
                that.getView().byId("fAttColHdrTab4").setUploadEnabled(false);
            },

            marquee: function (name) {
                // debugger
                var msg = "Dear " + name + " , Welcome to TAX Declaration Portal .Kindly note portal is open for Proposed Tax Declaration till 22nd of the month.Kindly save the data frequently, On submission Tax will be calculated.";// From date "+ DeclStdt + " To date "+ DeclEddt +" .";
                that.byId("idScrollText").setContent('<marquee style="font-size: 1.0rem;color: blue;font-height: 3.0rem;font-weight: italic">' + msg + '</marquee>');
                var aModel = that.getView().getModel("TaxHeader");
                that.fnSetProgressBar("0.00");
            },

            _onObjectMatched: function () {
                var that = this;
                if (sap.ui.getCore().getModel("OgolbelModel")) {
                    var Data = sap.ui.getCore().getModel("OgolbelModel").getData();
                    var ReqId = Data[0].RequestId;
                    var PerId = Data[0].PfNo;
                    this.ReqId = ReqId;
                    this.PerId = PerId;
                }
                that.oDataFetch();
            },

            onPressSelfUser: function () {
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    if (fnGetuser !== 'DEFAULT_USER') {
                        pernr = fnGetuser.substring(2, 7);
                    }
                    else {
                        // pernr = "16415";
                    }
                }
                else {
                    // pernr = "16415";
                }

                OtherPernr = "";

                that.oDataFetch(pernr, ReqId);

            },

            oDataFetch: function (pernr, ReqId) {

                var RequestId = ''
                sap.ui.core.BusyIndicator.show(0);
                that.getView().getModel("TaxDeclModel").read("/HeaderSet(Pernr='" + this.PerId + "',ReqId='" + this.ReqId + "')", {
                    urlParameters: {
                        "$expand": "z80d585,z80c586,z_581,Z_584,Zlic,Attachment"
                    },
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        var pgTaxDecl = new sap.ui.model.json.JSONModel(oData);
                        pgTaxDecl.setDefaultBindingMode("TwoWay");
                        that.getView().setModel(pgTaxDecl, "TaxHeader");

                        var aModel = that.getView().getModel("TaxHeader");
                        //  var SubModel =sap.ui.getCore().getModel("SavedModel");
                        var jModel = new sap.ui.model.json.JSONModel();
                        var sData = aModel.getJSON();
                        jModel.setJSON(sData);
                        sap.ui.getCore().setModel(jModel, "SavedModel");
                        sReqId = aModel.oData.ReqId;
                        var prnr = parseInt(aModel.oData.Pernr);
                        // aModel.oData.Pernr = prnr;
                        that.getView().byId("lEmpNo").setText("Employee No :" + prnr);

                        var Mofdtbirth = aModel.oData.ModifiedDate;
                        if (Mofdtbirth != null) {
                            var Mofdtbirth1 = that.dateForSap(Mofdtbirth);
                            var datemof = Mofdtbirth1.substring(0, 10);
                            that.getView().byId("tMofDt").setText(datemof);
                        }
                        else {
                            that.getView().byId("tMofDt").setText("");
                        }

                        var LastApp = aModel.oData.ApprovedDate;
                        if (LastApp != null) {
                            var LastApp1 = that.dateForSap(LastApp);
                            var datemof = LastApp1.substring(0, 10);
                            that.getView().byId("tlastAppDt").setText(datemof);
                        }
                        else {
                            that.getView().byId("tlastAppDt").setText("");
                        }


                        if (aModel.oData.z80c586.results[0].ActualFlag !== undefined) {
                            if (aModel.oData.z80c586.results[0].ActualFlag === "P") {

                                that.getView().byId("tb1col8vi").setVisible(false);
                                that.getView().byId("tb2col8vi").setVisible(false);
                            }
                        }

                        //    o var date1 = aModel.oData.DeclStdt;
                        //     var stdate =  date1.getDate() + '/' + (date1.getMonth() + 1) + '/' + date1.getFullYear();
                        //     var date2 = aModel.oData.DeclEddt;
                        //     var eddate =  date2.getDate() + '/' + (date2.getMonth() + 1) + '/' + date2.getFullYear();
                        var name = aModel.oData.Name;
                        // that.marquee(name,stdate,eddate);
                        that.marquee(name);
                        // enableFlag=true;
                        if (aModel.oData.ReqTp == "D") {
                            enableFlag = false;
                            that.setMode(enableFlag);
                            sap.m.MessageBox.show("Tax Portal is open for display only, you can't edit the screen now", {
                                icon: sap.m.MessageBox.Icon.INFORMATION,
                                title: "Information"
                            });
                            return 0;
                        }
                        else {
                            enableFlag = true;
                            that.setMode(enableFlag);
                        }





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
            onTabSelect: function () {
                var key = that.getView().byId("itbTaxdecl").getSelectedKey();
                switch (key) {
                    case "tab1":
                        that.getView().byId("btnNext").setVisible(true);
                        that.getView().byId("btnPrev").setVisible(false);
                        break;
                    case "tab5":
                        that.getView().byId("btnNext").setVisible(false);
                        that.getView().byId("btnPrev").setVisible(true);

                        that.getView().byId("btnSubmit").setEnabled(true);
                        break;
                    case "tab2":
                    case "tab3":
                    case "tab4":
                        that.getView().byId("btnNext").setVisible(true);
                        that.getView().byId("btnPrev").setVisible(true);
                        break;
                }
            },
            onAfterRendering: function () {

                that.HandleEvent();

            },
            HandleEvent: function () {

                ["col10R3tbl2", "col9R3tbl2", "col10R2tbl2", "col9R2tbl2",
                    "col11R1tbl2", "col9R1tbl2", "col18R2tbl1", "col12R2tbl1",
                    "col8R2tbl1", "col18R1tbl1", "col9R1tbl3", "col9R3tbl3", "col9R2tbl3",
                    "col10R3tbl3", "col11R1tbl3",].forEach(function (item, index) {
                        that.getView().byId(item).attachBrowserEvent("keydown", function (e) {
                            if (e.keyCode !== 13) {
                                e.preventDefault();
                            }
                        });

                    });

                // "ltb1col2", "ltb1col3", "ltb2col2", "ltb2col3",, "idedI", "chb80A", "iFinal", "iDedO", "iDedI",
                // "iTdsI", "iLoaS", "iLoaP", 

                ["ltb1scol2", "ltb1scol3", "col11R1tbl1", "col11R2tbl1", "col2R1tbl2",
                    "col3R1tbl2", "col4R1tbl2", "col5R1tbl2", "col3R2tbl2", "col2R2tbl2",
                    "col4R2tbl2", "col5R2tbl2", "col2R3tbl2", "col3R3tbl2", "col4R3tbl2",
                    "col5R3tbl2", "col2R3tbl3", "col3R3tbl3", "col4R3tbl3", "col5R3tbl3",
                    "col2R1tbl3", "col3R1tbl3", "col4R1tbl3", "col5R1tbl3", "col2R2tbl3",
                    "col3R2tbl3", "col4R2tbl3", "col5R2tbl3", "ltb2col2", "itLCGN", "itLCGS",
                    "i00BP", "itSCG", "itIFD", "itIFI", "i0tOI", "itTDS", "itSCGL"
                ].forEach(function (item, index) {
                    that.getView().byId(item).attachBrowserEvent("keypress", function (e) {
                        var key_codes = [48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 46, 43, 45];
                        if (!($.inArray(e.which, key_codes) >= 0)) {
                            e.preventDefault();
                        }
                    });
                });



                // $("col7R1tbl1").change(function () {      
                //     var inputvalues = $(this).val();      
                //       var regex = /[A-Z]{5}[0-9]{4}[A-Z]{1}$/;    
                //       if(!regex.test(inputvalues)){      
                //       $("col7R1tbl1").val("");    
                //       alert("invalid PAN no");    
                //       return regex.test(inputvalues);    
                //       }    
                //     });  
            },
            fnPrevStep: function () {
                prevTab = currTab;
                var key = that.getView().byId("itbTaxdecl").getSelectedKey();
                switch (key) {
                    // case "tab1":
                    //     if (that.getView().byId("itftab1").getEnabled() == true) {
                    //        // that.getView().byId("itbTaxdecl").fireSelect(that.getView().byId("itbTaxdecl").setSelectedKey("tab1"));
                    //        that.getOwnerComponent().getRouter().navTo("Pension");
                    //     }
                    //     break;

                    case "tab2":
                        if (that.getView().byId("itftab2").getEnabled() == true) {
                            that.getView().byId("itbTaxdecl").fireSelect(that.getView().byId("itbTaxdecl").setSelectedKey("tab1"));
                            that.getView().byId("btnNext").setVisible(true);
                            that.getView().byId("btnPrev").setVisible(false);
                            that.getView().byId("btnSubmit").setEnabled(false);
                        }
                        break;
                    case "tab3":
                        if (that.getView().byId("itftab3").getEnabled() == true) {
                            that.getView().byId("itbTaxdecl").fireSelect(that.getView().byId("itbTaxdecl").setSelectedKey("tab2"));
                            that.getView().byId("btnNext").setVisible(true);
                            that.getView().byId("btnPrev").setVisible(true);
                            that.getView().byId("btnSubmit").setEnabled(false);
                        }
                        break;
                    case "tab4":
                        if (that.getView().byId("itftab4").getEnabled() == true) {
                            that.getView().byId("itbTaxdecl").fireSelect(that.getView().byId("itbTaxdecl").setSelectedKey("tab3"));
                            that.getView().byId("btnNext").setVisible(true);
                            that.getView().byId("btnPrev").setVisible(true);
                            that.getView().byId("btnSubmit").setEnabled(false);
                        }
                        break;
                    case "tab5":
                        if (that.getView().byId("itftab5").getEnabled() == true) {
                            that.getView().byId("btnNext").setVisible(true);
                            that.getView().byId("btnPrev").setVisible(true);
                            that.getView().byId("btnSubmit").setEnabled(false);
                            that.getView().byId("itbTaxdecl").fireSelect(that.getView().byId("itbTaxdecl").setSelectedKey("tab4"));
                        }
                        break;
                }
                currTab = that.getView().byId("itbTaxdecl").getSelectedKey();
            },
            fnNextStep: function () {
                var key = this.getView().byId("itbTaxdecl").getSelectedKey();
                switch (key) {
                    case "tab1":
                        if (that.getView().byId("itftab2").getEnabled() == true) {
                            that.getView().byId("btnNext").setVisible(true);

                            that.getView().byId("itbTaxdecl").fireSelect(that.getView().byId("itbTaxdecl").setSelectedKey("tab2"));
                            that.getView().byId("btnPrev").setVisible(true);
                        }
                        break;
                    case "tab2":
                        if (that.getView().byId("itftab3").getEnabled() == true) {
                            that.getView().byId("btnNext").setVisible(true);
                            that.getView().byId("btnPrev").setVisible(true);
                            that.getView().byId("itbTaxdecl").fireSelect(that.getView().byId("itbTaxdecl").setSelectedKey("tab3"));

                        }
                        break;
                    case "tab3":
                        if (that.getView().byId("itftab4").getEnabled() == true) {
                            that.getView().byId("btnNext").setVisible(true);
                            that.getView().byId("btnPrev").setVisible(true);

                            that.getView().byId("itbTaxdecl").fireSelect(that.getView().byId("itbTaxdecl").setSelectedKey("tab4"));

                        }
                        break;
                    case "tab4":
                        if (that.getView().byId("itftab5").getVisible() == true) {
                            that.getView().byId("btnNext").setVisible(false);
                            that.getView().byId("btnPrev").setVisible(true);
                            that.getView().byId("btnSubmit").setEnabled(true);
                            that.getView().byId("itbTaxdecl").fireSelect(that.getView().byId("itbTaxdecl").setSelectedKey("tab5"));
                        }
                        break;
                }
                currTab = that.getView().byId("itbTaxdecl").getSelectedKey();
            },

            onChange: function (oEvent) {

                var updColl = this.getView().byId("UploadCollection");
                var oDataModel = that.getView().byId("pgInvPension").getModel();
                sap.ui.core.BusyIndicator.show(0);
                var fileName = oEvent.getParameter("files")[0].name;
                var fileType = oEvent.getParameter("files")[0].type;

                var oUploadCollection = oEvent.getSource();
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                //oDataModel.refreshSecurityToken();
                // Header Token
                var oCustomerHeaderToken = new UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                var customerHeaderSlug = new UploadCollectionParameter({
                    name: "slug",
                    value: encodeURIComponent(fileName)
                });
                updColl.addHeaderParameter(customerHeaderSlug);

                var customerHeaderAccept = new UploadCollectionParameter({
                    name: "Accept",
                    value: "application/json"
                });
                var customerHeaderRequest = new UploadCollectionParameter({
                    name: "X-Requested-With",
                    value: "X"
                });
                updColl.addHeaderParameter(customerHeaderAccept);
                updColl.addHeaderParameter(customerHeaderRequest);

            },

            onDD_change: function (oEvent) {
                var Id = oEvent.getSource().getId();
                if (that.getView().byId(Id).getSelectedKey() != "" || that.getView().byId(Id).getSelectedKey() != null) {
                    that.getView().byId(Id).setValueState("None")
                }

            },

            fnCheckMand: function () {
                var returnPara = 0;
                var oth1 = that.getView().byId("rA301").getSelected();
                var oth2 = that.getView().byId("rA302").getSelected();
                var oth3 = that.getView().byId("rA303").getSelected();
                var col11R1tbl1 = that.getView().byId("col11R1tbl1").getValue().replace(/,/gi, "");
                if (Number(col11R1tbl1) > 0 && oth1 == true) {
                    ["col5R1tbl1", "col7R1tbl1", "col8R1tbl1", "col12R1tbl1", "col9R1tbl1"].forEach(function (item) {
                        if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == ""
                        ) {
                            that.getView().byId(item).setValueState("Error");
                        }
                    });
                }
                if (Number(col11R1tbl1) > 0 && oth1 == true) {
                    ["col18R1tbl1"].forEach(function (item) {
                        if (that.getView().byId(item).getSelectedKey() == null || that.getView().byId(item).getSelectedKey() == "") {
                            that.getView().byId(item).setValueState("Error");
                        }
                    });
                }

                var col11R2tbl1 = that.getView().byId("col11R2tbl1").getValue().replace(/,/gi, "");
                if (Number(col11R2tbl1) > 0 && oth1 == true) {
                    ["col5R2tbl1", "col7R2tbl1", "col8R2tbl1", "col12R2tbl1", "col9R2tbl1"].forEach(function (item) {
                        if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == ""
                        ) {
                            that.getView().byId(item).setValueState("Error");
                        }
                    });
                }
                if (Number(col11R2tbl1) > 0 && oth1 == true) {
                    ["col18R2tbl1"].forEach(function (item) {
                        if (that.getView().byId(item).getSelectedKey() == null || that.getView().byId(item).getSelectedKey() == "") {
                            that.getView().byId(item).setValueState("Error");
                        }
                    });
                }

                var iFinal1 = that.getView().byId("col3R1tbl2").getValue().replace(/,/gi, "");
                if (Number(iFinal1) > 0 && (oth2 == true)) {
                    ["col11R1tbl2"].forEach(function (item) {
                        // ["col6R1tbl2", "col8R1tbl2", "col9R1tbl2", "col11R1tbl2"].forEach(function (item) {
                        if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == "") {
                            that.getView().byId(item).setValueState("Error");
                        }
                    });
                }
                var iFinal2 = that.getView().byId("col3R2tbl2").getValue().replace(/,/gi, "");
                if (Number(iFinal2) > 0 && (oth2 == true)) {
                    ["col10R2tbl2"].forEach(function (item) {
                        // ["col6R2tbl2", "col8R2tbl2", "col9R2tbl2", "col10R2tbl2"].forEach(function (item) {
                        if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == "") {
                            that.getView().byId(item).setValueState("Error");
                        }
                    });
                }
                var iFinal3 = that.getView().byId("col3R3tbl2").getValue().replace(/,/gi, "");
                if (Number(iFinal3) > 0 && (oth2 == true)) {
                    ["col10R3tbl2"].forEach(function (item) {
                        // ["col6R3tbl2", "col8R3tbl2", "col9R3tbl2", "col10R3tbl2"].forEach(function (item) {
                        if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == "") {
                            that.getView().byId(item).setValueState("Error");
                        }
                    });
                }

                var iFinal1 = that.getView().byId("col3R1tbl3").getValue().replace(/,/gi, "");
                if (Number(iFinal1) > 0 && (oth3 == true)) {
                    ["col11R1tbl3"].forEach(function (item) {
                        // ["col6R1tbl3", "col8R1tbl3", "col9R1tbl3", "col11R1tbl3"].forEach(function (item) {
                        if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == "") {
                            that.getView().byId(item).setValueState("Error");
                        }
                    });
                }
                var iFinal2 = that.getView().byId("col3R2tbl3").getValue().replace(/,/gi, "");
                if (Number(iFinal2) > 0 && (oth3 == true)) {
                    ["col10R2tbl3"].forEach(function (item) {
                        // ["col6R2tbl3", "col8R2tbl3", "col9R2tbl3", "col10R2tbl3"].forEach(function (item) {
                        if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == "") {
                            that.getView().byId(item).setValueState("Error");
                        }
                    });
                }
                var iFinal3 = that.getView().byId("col3R3tbl3").getValue().replace(/,/gi, "");
                if (Number(iFinal3) > 0 && (oth3 == true)) {
                    ["col10R3tbl3"].forEach(function (item) {
                        // ["col6R3tbl3", "col8R3tbl3", "col9R3tbl3", "col10R3tbl3"].forEach(function (item) {
                        if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == "") {
                            that.getView().byId(item).setValueState("Error");
                        }
                    });
                }

                ["col10R3tbl2",
                    // ["col6R3tbl2", "col8R3tbl2", "col9R3tbl2", "col10R3tbl2",
                    "col10R2tbl2",
                    // "col6R2tbl2", "col8R2tbl2", "col9R2tbl2", "col10R2tbl2",
                    "col11R1tbl2",
                    // "col6R1tbl2", "col8R1tbl2", "col9R1tbl2", "col11R1tbl2",
                    "col5R1tbl1", "col7R1tbl1", "col8R1tbl1", "col12R1tbl1", "col9R1tbl1", "col18R1tbl1",
                    "col5R2tbl1", "col7R2tbl1", "col8R2tbl1", "col12R2tbl1", "col9R2tbl1", "col18R2tbl1",
                    "col11R1tbl3",
                    // "col6R1tbl3", "col8R1tbl3", "col9R1tbl3", "col11R1tbl3",
                    "col10R2tbl3",
                    // "col6R2tbl3", "col8R2tbl3", "col9R2tbl3", "col10R2tbl3",
                    "col10R3tbl3"
                    // "col6R3tbl3", "col8R3tbl3", "col9R3tbl3", "col10R3tbl3"
                ].forEach(function (item) {
                    if (that.getView().byId(item).getValueState() == "Error") {
                        returnPara = 1;

                    }
                });
                return returnPara;
            },
            fnAmountChangeR7T3: function () {
                var item = "col3R2tbl3";
                if (that.getView().byId(item).getValue().trim() === '' || that.getView().byId(item).getValue().trim() === 0) {
                    {
                        ["col10R2tbl3"].forEach(function (item) {
                            // ["col6R2tbl3", "col8R2tbl3", "col9R2tbl3", "col10R2tbl3"].forEach(function (item) {
                            //  if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == "") {
                            that.getView().byId(item).setValueState("None");
                            // that.getView().byId("col11Rtbl3").setSelected(false); 
                            //}
                        });
                    }
                } else {
                    // that.getView().byId("col11Rtbl3").setSelected(true); 
                }
            },

            fnAmountChangeR6T3: function () {
                var item = "col3R1tbl3";
                if (that.getView().byId(item).getValue().trim() === '' || that.getView().byId(item).getValue().trim() === 0) {
                    {
                        ["col11R1tbl3"].forEach(function (item) {
                            // ["col6R1tbl3", "col8R1tbl3", "col9R1tbl3", "col11R1tbl3"].forEach(function (item) {
                            //  if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == "") {
                            that.getView().byId(item).setValueState("None");
                            // that.getView().byId("col12R1tbl3").setSelected(false); 
                            //}
                        });
                    }
                } else {
                    // that.getView().byId("col12R1tbl3").setSelected(true); 
                }
            },

            fnAmountChangeR5T3: function () {
                var item = "col3R3tbl3";
                if (that.getView().byId(item).getValue().trim() === '' || that.getView().byId(item).getValue().trim() === 0) {
                    {
                        ["col10R3tbl3"].forEach(function (item) {
                            // ["col6R3tbl3", "col8R3tbl3", "col9R3tbl3", "col10R3tbl3"].forEach(function (item) {
                            // if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == "") {
                            that.getView().byId(item).setValueState("None");
                            // that.getView().byId("col11R3tbl3").setSelected(false); 
                            //}
                        });
                    }
                } else {
                    // that.getView().byId("col11R3tbl3").setSelected(true); 
                }
            },
            fnAmountChangeR4T2: function () {
                var item = "col3R3tbl2";
                if (that.getView().byId(item).getValue().trim() === '' || that.getView().byId(item).getValue().trim() === 0) {
                    {
                        ["col10R3tbl2"].forEach(function (item) {
                            // ["col6R3tbl2", "col8R3tbl2", "col9R3tbl2", "col10R3tbl2"].forEach(function (item) {
                            //  if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == "") {
                            that.getView().byId(item).setValueState("None");
                            // that.getView().byId("col11R3tbl2").setSelected(false); 
                            //  }
                        });
                    }
                } else {
                    // that.getView().byId("col11R3tbl2").setSelected(true); 
                }
            },
            fnAmountChangeR3T2: function () {
                var item = "col3R2tbl2";
                if (that.getView().byId(item).getValue().trim() === '' || that.getView().byId(item).getValue().trim() === 0) {
                    {
                        ["col10R2tbl2"].forEach(function (item) {
                            // ["col6R2tbl2", "col8R2tbl2", "col9R2tbl2", "col10R2tbl2"].forEach(function (item) {
                            //  if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == "") {
                            that.getView().byId(item).setValueState("None");
                            // that.getView().byId("col11Rtbl2").setSelected(false);          
                            //  }
                        });
                    }
                } else {
                    // that.getView().byId("col11Rtbl2").setSelected(true);          
                }
            },
            fnAmountChangeR2T2: function () {
                var item = "col3R1tbl2";
                if (that.getView().byId(item).getValue().trim() === '' || that.getView().byId(item).getValue().trim() === 0) {
                    {
                        ["col11R1tbl2"].forEach(function (item) {
                            // ["col6R1tbl2", "col8R1tbl2", "col9R1tbl2", "col11R1tbl2"].forEach(function (item) {
                            //   if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == "") {
                            that.getView().byId(item).setValueState("None");
                            // that.getView().byId("col12R1tbl2").setSelected(false);          
                            //   }
                        });
                    }
                } else {
                    //  that.getView().byId("col12R1tbl2").setSelected(true);          
                }
            },
            fnAmountChangeR1T1: function () {
                var item = "col11R2tbl1";
                if (that.getView().byId(item).getValue().trim() === '' || that.getView().byId(item).getValue().trim() === 0) {
                    {
                        ["col5R2tbl1", "col7R2tbl1", "col8R2tbl1", "col12R2tbl1", "col9R2tbl1", "col18R2tbl1"].forEach(function (item) {
                            //if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == "") {
                            that.getView().byId(item).setValueState("None");
                            // that.getView().byId("col13R2tbl1").setSelected(false);          
                            //  }
                        });
                    }
                } else {
                    // that.getView().byId("col13R2tbl1").setSelected(true);          
                }
            },
            fnAmountChangeR0T1: function () {
                var item = "col11R1tbl1";
                if (that.getView().byId(item).getValue().trim() === '' || that.getView().byId(item).getValue().trim() === 0) {
                    {
                        ["col5R1tbl1", "col7R1tbl1", "col8R1tbl1", "col12R1tbl1", "col9R1tbl1", "col18R1tbl1"].forEach(function (item) {
                            // if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == "") {
                            that.getView().byId(item).setValueState("None");
                            // that.getView().byId("col13R1tbl1").setSelected(false); 
                            //}
                        });
                    }

                } else {
                    // that.getView().byId("col13R1tbl1").setSelected(true); 
                }
            },
            setMode: function (enableFlag) {
                var aModel = that.getView().getModel("TaxHeader");
                // "ltb1ncol2","ltb1ncol7",
                // ["ltb1scol2","ltb2col2"].forEach(function (item) {

                //     that.getView().byId(item).setEditable(enableFlag);
                // });

                //     if(aModel.oData.EditFlag=="A")
                //     {
                //         ["ltb1scol3","ltb2col3"].forEach(function (item) {

                //             that.getView().byId(item).setEditable(enableFlag);
                //             that.getView().byId(item).setEnabled(enableFlag);
                //         });
                //     }
                //    if(aModel.oData.ProposedFlag=="X")
                //    {
                //     ["ltb1scol2","ltb2col2"].forEach(function (item) {
                //         that.getView().byId(item).setEnabled(enableFlag);
                //         that.getView().byId(item).setEditable(enableFlag);
                //     });-
                //    }
                [
                    "rA301", "rA302", "rA303", "i00BP",
                    "itSCG", "itIFD", "itIFI", "itLCGN", "itLCGS",
                    "i0tOI", "itTDS",
                    "col11R1tbl1", "col5R1tbl1", "col6R1tbl1", "col7R1tbl1", "col8R1tbl1", "col9R1tbl1", "col11R1tbl1", "col12R1tbl1", "col13R1tbl1",
                    "col11R2tbl1", "col5R2tbl1", "col6R2tbl1", "col7R2tbl1", "col8R2tbl1", "col9R2tbl1", "col11R2tbl1", "col12R2tbl1", "col13R2tbl1",
                    "col2R1tbl2", "col3R1tbl2", "col4R1tbl2", "col5R1tbl2", "col6R1tbl2", "col7R1tbl2", "col8R1tbl2", "col9R1tbl2", "col11R1tbl2", "col12R1tbl2",
                    "col2R2tbl2", "col3R2tbl2", "col5R2tbl2", "col6R2tbl2", "col4R2tbl2", "col7R2tbl2", "col8R2tbl2", "col9R2tbl2", "col10R2tbl2", "col11Rtbl2",
                    "col2R3tbl2", "col3R3tbl2", "col4R3tbl2", "col5R3tbl2", "col6R3tbl2", "col7R3tbl2", "col8R3tbl2", "col9R3tbl2", "col10R3tbl2", "col11R3tbl2",
                    "col2R3tbl3", "col3R3tbl3", "col4R3tbl3", "col5R3tbl3", "col6R3tbl3", "col7R3tbl3", "col8R3tbl3", "col9R3tbl3", "col10R3tbl3", "col11R3tbl3",
                    "col2R1tbl3", "col3R1tbl3", "col4R1tbl3", "col5R1tbl3", "col6R1tbl3", "col7R1tbl3", "col8R1tbl3", "col9R1tbl3", "col11R1tbl3", "col12R1tbl3",
                    "col2R2tbl3", "col3R2tbl3", "col4R2tbl3", "col5R2tbl3", "col6R2tbl3", "col7R2tbl3", "col8R2tbl3", "col9R2tbl3", "col10R2tbl3", "col11Rtbl3",
                    "itSCGL", "itSCG"

                ].forEach(function (item) {

                    that.getView().byId(item).setEnabled(false);
                });

                that.getView().byId("btnSubmit").setVisible(enableFlag);
                that.getView().byId("btnSave").setVisible(enableFlag);

                that.getView().byId("btnNext").setVisible(true);

                that.setAttachments(); //to Set Attachment Data
            },
            setAttachments: function () {
                var oModel = that.getView().getModel("TaxHeader");
                var attLen = oModel.oData.Attachment.results.length;
                var attCtr = 0;
                var AttLenHdr = 0;
                var rec = "";
                var oData = "";
                var uplContHdr = that.getView().byId("fAttColHdr").getModel("AttModel");
                var attModHdr = uplContHdr.getData();
                var DocType, dec_url, selDt, mapDt;
                for (attCtr = 0; attCtr < attLen; attCtr++) {
                    selDt = new Date(oModel.oData.Attachment.results[attCtr].Erfdt);
                    mapDt = selDt.getFullYear() + '/' + (selDt.getMonth() + 1) + '/' + selDt.getDate();
                    dec_url = decodeURIComponent(oModel.oData.Attachment.results[attCtr].Url);
                    DocType = (oModel.oData.Attachment.results[attCtr].Identifier).substring(0, 4);

                    rec = {

                        "Identifier": '' + oModel.oData.Attachment.results[attCtr].Identifier + '',
                        "mimeType": '' + oModel.oData.Attachment.results[attCtr].Mimetype + '',
                        "fileName": '' + oModel.oData.Attachment.results[attCtr].FileName + '',
                        // "uploadedDate" : '' + new Date(mapDt) + '',  
                        "docType": '' + DocType + '',
                        "url": dec_url
                    };

                    attModHdr.items.unshift(rec);
                    AttLenHdr = AttLenHdr + 1;
                };
                var pItemsHdr = attModHdr.items;
                pItemsHdr.splice(AttLenHdr, 1);
                uplContHdr.setData(attModHdr);
                that.getView().byId("fAttColHdr").setUploadEnabled(false);
                that.getView().byId("fAttColHdrC").setUploadEnabled(false);
                that.getView().byId("fAttColHdrTab4").setUploadEnabled(false);

                var attModel = that.getView().byId("fAttColHdr").getModel("AttModel").getData();
            },


            onSave: function (oEvent) {

                sap.ui.core.BusyIndicator.show(0);

                var oInpFld = oEvent.getSource().getId()
                var InputFlag = "R";
                var messageText = "Request has been rejected.";
                that.onCreateRequest(InputFlag, messageText);

            },
            onSubmit: function () {

                sap.ui.core.BusyIndicator.show(0);

                var InputFlag = "X";
                var messageText = "Request has been approved."
                var para = that.fnCheckMand();
                if (para == 0) {
                    that.onCreateRequest(InputFlag, messageText);
                } else {
                    sap.m.MessageBox.show(this._oResourceBundle.getText("ErrorMan"), {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: this._oResourceBundle.getText("Error")
                    });
                    return 0;
                }
            },
            fnOnSetValueState: function (id, valueState, stateText, controlType) {

                if (valueState == "") {
                    valueState = "None"
                    stateText = "";
                }
                else {
                    valueState = "Error";
                }
                switch (controlType) {
                    case 'i':
                    case 'd':
                        sap.ui.getCore().byId(id).setValueState(valueState);
                        sap.ui.getCore().byId(id).setValueStateText(stateText);
                        // that.getView().byId(id).setTooltip(stateText);
                        break;
                }
            },

            fnCheckMandSch: function () {
                errFlag = 0;
                sap.ui.getCore().byId("tlic").getItems().forEach(function (item, i) {
                    item.getCells().forEach(function (cell, j) {
                        if ((sap.ui.getCore().byId("iT1R1c2").getEnabled() == false &&
                            sap.ui.getCore().byId("dT1R1c3").getEnabled() == false &&
                            sap.ui.getCore().byId("iT1R1c4").getEnabled() == false &&
                            sap.ui.getCore().byId("iT1R1c5").getEnabled() == false &&
                            sap.ui.getCore().byId("iT1R1c6").getEnabled() == false &&
                            sap.ui.getCore().byId("iT1R1c7").getEnabled() == false &&
                            sap.ui.getCore().byId("iT1R1c8").getEnabled() == false)) {
                            //do not check
                        } else {
                            if (typeof cell.getEnabled === 'function') {
                                if (typeof cell.getValue === 'function' && cell.getEnabled() == true) {
                                    if (cell.getValue().trim() === "") {
                                        that.fnOnSetValueState(cell.sId, "e", "", "i");
                                        errFlag = 1;
                                    }
                                    else if (cell.getValueState() == "Error") {
                                        var text = cell.getValueStateText();
                                        that.fnOnSetValueState(cell.sId, "e", text, "i");
                                        errFlag = 1;
                                    }
                                    else {
                                        that.fnOnSetValueState(cell.sId, "", "", "i");
                                    }
                                }
                                else if (typeof cell.getDateValue === 'function' && cell.getEnabled() == true) {
                                    if (cell.getDateValue() === null) {
                                        that.fnOnSetValueState(cell.sId, "e", "", "d");
                                        errFlag = 1;
                                    }
                                    else {
                                        that.fnOnSetValueState(cell.sId, "", "", "d");
                                    }
                                }
                            }
                        }
                    })
                })
                return errFlag;
            },

            fnProposedAmount: function (oEvent) {
                // debugger;
                var val = oEvent.getSource().getId();
                if (that.getView().byId(val).getValue().trim() === '' || that.getView().byId(val).getValue().trim() === 0) {
                    that.getView().byId(val).setValue("0.00");
                }
            },

            setModelforSap: function () {
                var yModelData = that.getView().getModel("TaxHeader");

                ["ltb1scol2", "ltb1scol3", "ltb2col2", "ltb2col3", "col11R1tbl1", "col11R2tbl1", "col2R1tbl2",
                    "col3R1tbl2", "col4R1tbl2", "col5R1tbl2", "col3R2tbl2", "col2R2tbl2",
                    "col4R2tbl2", "col5R2tbl2", "col2R3tbl2", "col3R3tbl2", "col4R3tbl2",
                    "col5R3tbl2", "col2R3tbl3", "col3R3tbl3", "col4R3tbl3", "col5R3tbl3",
                    "col2R1tbl3", "col3R1tbl3", "col4R1tbl3", "col5R1tbl3", "col2R2tbl3",
                    "col3R2tbl3", "col4R2tbl3", "col5R2tbl3", "ltb2col2", "itTDS", "i0tOI",
                    "itIFI", "itIFD", "itSCGL", "itSCG", "itLCGS", "itLCGN", "i00BP"
                ].forEach(function (item, index) {

                    if (typeof that.getView().byId(item).getValue === 'function') {
                        if (that.getView().byId(item).getBindingInfo('value') != undefined) {
                            if (that.getView().byId(item).getBindingInfo('value').type != undefined) {
                                if (that.getView().byId(item).getBindingInfo('value').type.sName === 'Float') {
                                    if (that.getView().byId(item).getValue().trim() === '' || that.getView().byId(item).getValue().trim() === 0) {
                                        yModelData.setProperty(that.getView().byId(item).getBindingPath('value'), '0.00');
                                    } else {
                                        var value = that.getView().byId(item).getValue().replace(/,/gi, "");
                                        yModelData.setProperty(that.getView().byId(item).getBindingPath('value'), value.toString());
                                    }
                                }
                            }
                        }
                    }
                });

                yModelData.oData.TotalSize = "" + yModelData.oData.TotalSize;

                var Itemz80d585Len = yModelData.oData.z80d585.results.length;
                for (var ctr = 0; ctr < Itemz80d585Len; ctr++) {
                    yModelData.oData.z80d585.results[ctr].Pcn = "" + yModelData.oData.z80d585.results[ctr].Pcn;
                    yModelData.oData.z80d585.results[ctr].Acn = "" + yModelData.oData.z80d585.results[ctr].Acn;
                }
                var Itemz80c586Len = yModelData.oData.z80c586.results.length;
                for (var ctr = 0; ctr < Itemz80c586Len; ctr++) {
                    yModelData.oData.z80c586.results[ctr].Pin = "" + yModelData.oData.z80c586.results[ctr].Pin;
                    yModelData.oData.z80c586.results[ctr].Ain = "" + yModelData.oData.z80c586.results[ctr].Ain;
                }
                var ItemZlicLen = yModelData.oData.Zlic.results.length;
                for (var ctr = 0; ctr < ItemZlicLen; ctr++) {
                    yModelData.oData.Zlic.results[ctr].Pramt = "" + yModelData.oData.Zlic.results[ctr].Pramt;
                    yModelData.oData.Zlic.results[ctr].Actpramt = "" + yModelData.oData.Zlic.results[ctr].Actpramt;
                }

                yModelData.oData.z_581.Hrcfr = "" + yModelData.oData.z_581.Hrcfr;
                yModelData.oData.z_581.Tfurv = "" + yModelData.oData.z_581.Tfurv;
                yModelData.oData.z_581.Hlamt = "" + yModelData.oData.z_581.Hlamt;
                yModelData.oData.z_581.Rtamt = "" + yModelData.oData.z_581.Rtamt;
                var Itemz584Len = yModelData.oData.Z_584.results.length;
                for (var ctr = 0; ctr < Itemz584Len; ctr++) {
                    yModelData.oData.Z_584.results[ctr].Letvl = "" + yModelData.oData.Z_584.results[ctr].Letvl;
                    yModelData.oData.Z_584.results[ctr].Int24 = "" + yModelData.oData.Z_584.results[ctr].Int24;
                    yModelData.oData.Z_584.results[ctr].Oth24 = "" + yModelData.oData.Z_584.results[ctr].Oth24;
                    yModelData.oData.Z_584.results[ctr].Rep24 = "" + yModelData.oData.Z_584.results[ctr].Rep24;
                    yModelData.oData.Z_584.results[ctr].Tdsot = "" + yModelData.oData.Z_584.results[ctr].Tdsot;
                    yModelData.oData.Z_584.results[ctr].Unspi = "" + yModelData.oData.Z_584.results[ctr].Unspi;
                    yModelData.oData.Z_584.results[ctr].Intst = "" + yModelData.oData.Z_584.results[ctr].Intst;
                    yModelData.oData.Z_584.results[ctr].Dvded = "" + yModelData.oData.Z_584.results[ctr].Dvded;
                    yModelData.oData.Z_584.results[ctr].Cpgss = "" + yModelData.oData.Z_584.results[ctr].Cpgss;
                    yModelData.oData.Z_584.results[ctr].Cpgns = "" + yModelData.oData.Z_584.results[ctr].Cpgns;
                    yModelData.oData.Z_584.results[ctr].Cpgls = "" + yModelData.oData.Z_584.results[ctr].Cpgls;
                    yModelData.oData.Z_584.results[ctr].Cpgss = "" + yModelData.oData.Z_584.results[ctr].Cpgss;
                    yModelData.oData.Z_584.results[ctr].Cpgln = "" + yModelData.oData.Z_584.results[ctr].Cpgln;
                    yModelData.oData.Z_584.results[ctr].Tdsat = "" + yModelData.oData.Z_584.results[ctr].Tdsat;
                    yModelData.oData.Z_584.results[ctr].Bspft = "" + yModelData.oData.Z_584.results[ctr].Bspft;
                    yModelData.oData.Z_584.results[ctr].Subty = "0001"
                    yModelData.oData.Z_584.results[ctr].Dvdnd = "0.00";
                    yModelData.oData.Z_584.results[ctr].Intrs = "0.00";
                    //yModelData.oData.Z_584.results[ctr].Leper = "" + yModelData.oData.Z_584.results[ctr].Bspft;
                }
                yModelData.oData.Z_584.results[8].Subty = "0002";// Last row required for subtype 2 "RowNo 21"


                if (that.getView().byId("rA301").getSelected() == true) {
                    yModelData.oData.Z_584.results[0].Rento = '1'
                    yModelData.oData.Z_584.results[1].Rento = '1'
                }
                else if (that.getView().byId("rA302").getSelected() == true) {
                    yModelData.oData.Z_584.results[2].Rento = '2';
                    yModelData.oData.Z_584.results[3].Rento = '2';
                    yModelData.oData.Z_584.results[4].Rento = '2';
                } else if (that.getView().byId("rA303").getSelected() == true) {
                    yModelData.oData.Z_584.results[5].Rento = '3';
                    yModelData.oData.Z_584.results[6].Rento = '3';
                    yModelData.oData.Z_584.results[7].Rento = '3';
                }

                if (that.getView().byId("col12R2tbl1").getSelectedKey() == '1') {
                    yModelData.oData.Z_584.results[0].Posob = '1';
                }
                else if (that.getView().byId("col12R2tbl1").getSelectedKey() == '2')
                    yModelData.oData.Z_584.results[0].Posob = '2';

                if (that.getView().byId("col12R2tbl1").getSelectedKey() == '1') {
                    yModelData.oData.Z_584.results[1].Posob = '1';
                }
                else if (that.getView().byId("col12R2tbl1").getSelectedKey() == '2')
                    yModelData.oData.Z_584.results[1].Posob = '2';

                if (that.getView().byId("col11R1tbl2").getSelectedKey() == '1') {
                    yModelData.oData.Z_584.results[2].Posob = '1';
                }
                else if (that.getView().byId("col11R1tbl2").getSelectedKey() == '2')
                    yModelData.oData.Z_584.results[2].Posob = '2';

                if (that.getView().byId("col10R2tbl2").getSelectedKey() == '1') {
                    yModelData.oData.Z_584.results[3].Posob = '1';
                }
                else if (that.getView().byId("col10R2tbl2").getSelectedKey() == '2')
                    yModelData.oData.Z_584.results[3].Posob = '2';

                if (that.getView().byId("col10R3tbl2").getSelectedKey() == '1') {
                    yModelData.oData.Z_584.results[4].Posob = '1';
                }
                else if (that.getView().byId("col10R3tbl2").getSelectedKey() == '2')
                    yModelData.oData.Z_584.results[4].Posob = '2';

                if (that.getView().byId("col10R3tbl3").getSelectedKey() == '1') {
                    yModelData.oData.Z_584.results[5].Posob = '1';
                }
                else if (that.getView().byId("col10R3tbl3").getSelectedKey() == '2')
                    yModelData.oData.Z_584.results[5].Posob = '2';

                if (that.getView().byId("col11R1tbl3").getSelectedKey() == '1') {
                    yModelData.oData.Z_584.results[6].Posob = '1';
                }
                else if (that.getView().byId("col11R1tbl3").getSelectedKey() == '2')
                    yModelData.oData.Z_584.results[6].Posob = '2';

                if (that.getView().byId("col10R2tbl3").getSelectedKey() == '1') {
                    yModelData.oData.Z_584.results[7].Posob = '1';
                }
                else if (that.getView().byId("col10R2tbl3").getSelectedKey() == '2')
                    yModelData.oData.Z_584.results[7].Posob = '2';


                if (that.getView().byId("col8R1tbl1").getSelectedKey() == '(a)') {
                    yModelData.oData.Z_584.results[0].Letyp = '(a)';
                }
                else if (that.getView().byId("col8R1tbl1").getSelectedKey() == '(b)')
                    yModelData.oData.Z_584.results[0].Letyp = '(b)';
                //else if (that.getView().byId("col8R1tbl1").getSelectedKey() == '(c)')
                // yModelData.oData.Z_584.results[0].Letyp = '(c)';

                if (that.getView().byId("col8R2tbl1").getSelectedKey() == '(a)') {
                    yModelData.oData.Z_584.results[1].Letyp = '(a)';
                }
                else if (that.getView().byId("col8R2tbl1").getSelectedKey() == '(b)')
                    yModelData.oData.Z_584.results[1].Letyp = '(b)';
                //else if (that.getView().byId("col8R2tbl1").getSelectedKey() == '(c)')
                // yModelData.oData.Z_584.results[1].Letyp = '(c)';



                if (that.getView().byId("col9R1tbl1").getSelectedKey() == 'a') {
                    yModelData.oData.Z_584.results[0].Loan_pur = 'a';
                }
                else if (that.getView().byId("col9R1tbl1").getSelectedKey() == 'b')
                    yModelData.oData.Z_584.results[0].Loan_pur = 'b';
                //else if (that.getView().byId("col8R1tbl1").getSelectedKey() == '(c)')
                // yModelData.oData.Z_584.results[0].Letyp = '(c)';

                if (that.getView().byId("col9R2tbl1").getSelectedKey() == 'a') {
                    yModelData.oData.Z_584.results[1].Loan_pur = 'a';
                }
                else if (that.getView().byId("col9R2tbl1").getSelectedKey() == 'b')
                    yModelData.oData.Z_584.results[1].Loan_pur = 'b';

                if (that.getView().byId("col9R1tbl2").getSelectedKey() == '(a)') {
                    yModelData.oData.Z_584.results[2].Letyp = '(a)';
                }
                else if (that.getView().byId("col9R1tbl2").getSelectedKey() == '(b)')
                    yModelData.oData.Z_584.results[2].Letyp = '(b)';
                //else if (that.getView().byId("col9R1tbl2").getSelectedKey() == '(c)')
                // yModelData.oData.Z_584.results[2].Letyp = '(c)';

                if (that.getView().byId("col9R2tbl2").getSelectedKey() == '(a)') {
                    yModelData.oData.Z_584.results[3].Letyp = '(a)';
                }
                else if (that.getView().byId("col9R2tbl2").getSelectedKey() == '(b)')
                    yModelData.oData.Z_584.results[3].Letyp = '(b)';
                //else if (that.getView().byId("col9R2tbl2").getSelectedKey() == '(c)')
                // yModelData.oData.Z_584.results[3].Letyp = '(c)';

                if (that.getView().byId("col9R3tbl2").getSelectedKey() == '(a)') {
                    yModelData.oData.Z_584.results[4].Letyp = '(a)';
                }
                else if (that.getView().byId("col9R3tbl2").getSelectedKey() == '(b)')
                    yModelData.oData.Z_584.results[4].Letyp = '(b)';
                //else if (that.getView().byId("col9R3tbl2").getSelectedKey() == '(c)')
                // yModelData.oData.Z_584.results[4].Letyp = '(c)';

                if (that.getView().byId("col9R3tbl3").getSelectedKey() == '(a)') {
                    yModelData.oData.Z_584.results[5].Letyp = '(a)';
                }
                else if (that.getView().byId("col9R3tbl3").getSelectedKey() == '(b)')
                    yModelData.oData.Z_584.results[5].Letyp = '(b)';
                //else if (that.getView().byId("col9R3tbl3").getSelectedKey() == '(c)')
                // yModelData.oData.Z_584.results[5].Letyp = '(c)';

                if (that.getView().byId("col9R1tbl3").getSelectedKey() == '(a)') {
                    yModelData.oData.Z_584.results[6].Letyp = '(a)';
                }
                else if (that.getView().byId("col9R1tbl3").getSelectedKey() == '(b)')
                    yModelData.oData.Z_584.results[6].Letyp = '(b)';
                //else if (that.getView().byId("col9R1tbl3").getSelectedKey() == '(c)')
                // yModelData.oData.Z_584.results[6].Letyp = '(c)';

                if (that.getView().byId("col9R2tbl3").getSelectedKey() == '(a)') {
                    yModelData.oData.Z_584.results[7].Letyp = '(a)';
                }
                else if (that.getView().byId("col9R2tbl3").getSelectedKey() == '(b)')
                    yModelData.oData.Z_584.results[7].Letyp = '(b)';
                //else if (that.getView().byId("col9R2tbl3").getSelectedKey() == '(c)')
                // yModelData.oData.Z_584.results[7].Letyp = '(c)';


                if (that.getView().byId("col18R1tbl1").getSelectedKey() == 'LNS01') {
                    yModelData.oData.Z_584.results[0].Llmit = 'LNS01';
                }
                else if (that.getView().byId("col18R1tbl1").getSelectedKey() == 'LNS02')
                    yModelData.oData.Z_584.results[0].Llmit = 'LNS02';
                else if (that.getView().byId("col18R1tbl1").getSelectedKey() == 'LNS03')
                    yModelData.oData.Z_584.results[0].Llmit = 'LNS03';
                else if (that.getView().byId("col18R1tbl1").getSelectedKey() == 'LNS04')
                    yModelData.oData.Z_584.results[0].Llmit = 'LNS04';
                else if (that.getView().byId("col18R1tbl1").getSelectedKey() == 'LNS05')
                    yModelData.oData.Z_584.results[0].Llmit = 'LNS05';

                if (that.getView().byId("col18R2tbl1").getSelectedKey() == 'LNS01') {
                    yModelData.oData.Z_584.results[1].Llmit = 'LNS01';
                }
                else if (that.getView().byId("col18R2tbl1").getSelectedKey() == 'LNS02')
                    yModelData.oData.Z_584.results[1].Llmit = 'LNS02';
                else if (that.getView().byId("col18R2tbl1").getSelectedKey() == 'LNS03')
                    yModelData.oData.Z_584.results[1].Llmit = 'LNS03';
                else if (that.getView().byId("col18R2tbl1").getSelectedKey() == 'LNS04')
                    yModelData.oData.Z_584.results[1].Llmit = 'LNS04';
                else if (that.getView().byId("col18R2tbl1").getSelectedKey() == 'LNS05')
                    yModelData.oData.Z_584.results[1].Llmit = 'LNS05';




                // yModelData.oData.Z_584.Llmit = that.getView().byId("CbInL").getSelectedKey();
                // yModelData.oData.Z_584.Letyp = that.getView().byId("CbLen").getSelectedKey();
                yModelData.oData.z_581.Accom = that.getView().byId("CbAcc").getSelectedKey();
                yModelData.oData.z_581.Metro = that.getView().byId("CbCit").getSelectedKey();
                //  yModelData.oData.z_581.Hrexe = that.getView().byId("cbtex").getSelected();
                //  yModelData.oData.z_581.ldade = that.getView().byId("cbdec").getSelected();


                if (that.getView().byId("cbtex").getSelected() == true) { yModelData.oData.z_581.Hrtxe = '1' }
                if (that.getView().byId("cbdec").getSelected() == true) { yModelData.oData.z_581.Ldade = '1' }

                // if (that.getView().byId("sfDT3form3").getVisible() == true) {

                if (that.getView().byId("col13R1tbl1").getSelected() == true) { yModelData.oData.Z_584.results[0].Dedin = 'X' }
                else {
                    yModelData.oData.Z_584.results[0].Dedin = ''
                }
                if (that.getView().byId("col13R2tbl1").getSelected() == true) { yModelData.oData.Z_584.results[1].Dedin = 'X' }
                else {
                    yModelData.oData.Z_584.results[1].Dedin = ''
                }


                if (that.getView().byId("col12R1tbl2").getSelected() == true) { yModelData.oData.Z_584.results[2].Dedin = 'X' }
                else {
                    yModelData.oData.Z_584.results[2].Dedin = ''
                }
                if (that.getView().byId("col11Rtbl2").getSelected() == true) { yModelData.oData.Z_584.results[3].Dedin = 'X' }
                else {
                    yModelData.oData.Z_584.results[3].Dedin = ''
                }
                if (that.getView().byId("col11R3tbl2").getSelected() == true) { yModelData.oData.Z_584.results[4].Dedin = 'X' }
                else {
                    yModelData.oData.Z_584.results[4].Dedin = ''
                }

                if (that.getView().byId("col11R3tbl3").getSelected() == true) { yModelData.oData.Z_584.results[5].Dedin = 'X' }
                else {
                    yModelData.oData.Z_584.results[5].Dedin = ''
                }

                if (that.getView().byId("col12R1tbl3").getSelected() == true) { yModelData.oData.Z_584.results[6].Dedin = 'X' }
                else {
                    yModelData.oData.Z_584.results[6].Dedin = ''
                }
                if (that.getView().byId("col11Rtbl3").getSelected() == true) { yModelData.oData.Z_584.results[7].Dedin = 'X' }
                else {
                    yModelData.oData.Z_584.results[7].Dedin = ''
                }

                return yModelData;

            },

            dateForSap: function (inDate) {
                var tdDt = new Date(inDate);
                var h = tdDt.getUTCHours();
                var min = tdDt.getUTCMinutes() + 1;
                var sec = tdDt.getUTCSeconds() + 1;

                var uDtYyyy = '';
                var year = '';
                var mth = '';
                var day = '';
                var month = '';
                var fDay = '';
                year = tdDt.getFullYear();
                mth = tdDt.getMonth();
                day = tdDt.getDate();

                if (mth < 10) {
                    month = (+(mth) + 1);
                    if (month < 10) {
                        month = "0" + month;
                    }
                } else
                    month = "" + (+(mth) + 1);
                if (day < 10)
                    fDay = '0' + day;
                else
                    fDay = "" + day;
                uDtYyyy = year + "-" + month + "-" + fDay;

                var outDate = uDtYyyy + "T" + h + ":" + min + ":" + sec;
                return outDate;
            },

            onCreateRequest: function (InputFlag, messageText) {
                // debugger;
                var SubModel = that.getView().getModel("TaxHeader");
                var jModel = new sap.ui.model.json.JSONModel();
                var sData = SubModel.getJSON();
                jModel.setJSON(sData);
                pernr = jModel.oData.Pernr;
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss"
                });
                var date = oDateTimeInstance.format(new Date());
                var PModel = that.setModelforSap();
                for (var i = 0; i < PModel.oData.z80c586.results.length; i++) {

                    if (PModel.oData.z80c586.results[i].Ain !== "0.00" && PModel.oData.z80c586.results[i].AppStatus === "") {
                        sap.m.MessageBox.error("Please select approval status in 80c Section.");
                        sap.ui.core.BusyIndicator.hide(0);
                        return false;
                    }
                }

                for (var i = 0; i < PModel.oData.z80d585.results.length; i++) {

                    if (PModel.oData.z80d585.results[i].Acn !== "0.00" && PModel.oData.z80d585.results[i].AppStatus === "") {
                        sap.m.MessageBox.error("Please select approval status in other 80c Section.");
                        sap.ui.core.BusyIndicator.hide(0);
                        return false;
                    }
                }
                for (var i = 0; i < PModel.oData.Z_584.results.length; i++) {
                    // debugger;
                    if (PModel.oData.Z_584.results[i].RowNo !== 21 && (PModel.oData.Z_584.results[i].Int24 !== "0.00" || PModel.oData.Z_584.results[i].Letvl !== "0.00"
                        || PModel.oData.Z_584.results[i].Tdsot !== "0.00" || PModel.oData.Z_584.results[i].Oth24 !== "0.00")) {

                        if (PModel.oData.Z_584.results[i].AppStatus === "") {
                            // sap.m.MessageBox.error("Please select approval status in Income from house property.");
                            sap.m.MessageBox.error("Please select approval status in Income from house property.");
                            sap.ui.core.BusyIndicator.hide(0);
                            return false;
                        }
                    }
                }
                // debugger;
                for (var i = 0; i < PModel.oData.Z_584.results.length; i++) {

                    if (PModel.oData.Z_584.results[i].RowNo === 21 && (PModel.oData.Z_584.results[i].Bspft !== "0.00" || PModel.oData.Z_584.results[i].Cpgln !== "0.00"
                        || PModel.oData.Z_584.results[i].Cpgls !== "0.00" || PModel.oData.Z_584.results[i].Cpgss !== "0.00" || PModel.oData.Z_584.results[i].Dvded !== "0.00"
                        || PModel.oData.Z_584.results[i].Intst !== "0.00" || PModel.oData.Z_584.results[i].Unspi !== "0.00" || PModel.oData.Z_584.results[i].Tdsat !== "0.00"
                        || PModel.oData.Z_584.results[i].Int24 !== "0.00")) {

                        if (PModel.oData.Z_584.results[i].AppStatus === "") {
                            sap.m.MessageBox.error("Please select approval status in Income from Other sources.");
                            sap.ui.core.BusyIndicator.hide(0);
                            return false;
                        }
                    }

                }

                if (InputFlag === "X") {
                    for (var i = 0; i < PModel.oData.z80c586.results.length; i++) {

                        if (PModel.oData.z80c586.results[i].Ain !== "0.00" && PModel.oData.z80c586.results[i].AppStatus !== "APPROVED") {
                            sap.m.MessageBox.error("Please select approval status as APPROVED while approving the request in 80c Section.");
                            sap.ui.core.BusyIndicator.hide(0);
                            return false;
                        }

                    }

                    for (var i = 0; i < PModel.oData.z80d585.results.length; i++) {

                        if (PModel.oData.z80d585.results[i].Acn !== "0.00" && PModel.oData.z80d585.results[i].AppStatus !== "APPROVED") {
                            sap.m.MessageBox.error("Please select approval status as APPROVED while approving the request in Other 80 Sections or reject the request.");
                            sap.ui.core.BusyIndicator.hide(0);
                            return false;
                        }

                    }


                    for (var i = 0; i < PModel.oData.Z_584.results.length; i++) {

                        if (PModel.oData.Z_584.results[i].Int24 !== "0.00" && PModel.oData.Z_584.results[i].AppStatus !== "APPROVED") {
                            sap.m.MessageBox.error("Please select approval status as APPROVED while approving the request  in Income from house property or reject the request.");
                            sap.ui.core.BusyIndicator.hide(0);
                            return false;
                        }

                    }

                    for (var i = 0; i < PModel.oData.Z_584.results.length; i++) {

                        if (PModel.oData.Z_584.results[i].RowNo === "21" && PModel.oData.Z_584.results[i].Bspft !== "0.00" && PModel.oData.Z_584.results[i].Cpgln !== "0.00" && PModel.oData.Z_584.results[i].Cpgls !== "0.00" && PModel.oData.Z_584.results[i].Cpgss !== "0.00" && PModel.oData.Z_584.results[i].Dvded !== "0.00" && PModel.oData.Z_584.results[i].Intst !== "0.00" && PModel.oData.Z_584.results[i].Unspi !== "0.00" && PModel.oData.Z_584.results[i].Tdsat !== "0.00" && PModel.oData.Z_584.results[i].Int24 !== "0.00" && PModel.oData.Z_584.results[i].AppStatus !== "APPROVED") {
                            sap.m.MessageBox.error("Please select approval status as APPROVED while approving the request  in Income from Other sources or reject the request.");
                            sap.ui.core.BusyIndicator.hide(0);
                            return false;

                        }

                    }


                }


                // for (var i = 0; i < PModel.oData.Z_584.results.length; i++) {

                //     if(PModel.oData.Z_584.results[i].Int24!=="0.00" && PModel.oData.Z_584.results[i].AppStatus!==""){
                //         sap.m.MessageBox.error("Please select approval status.");
                //         break;
                //     }

                // }

                for (var i = 0; i < PModel.oData.Zlic.results.length; i++) {
                    if (PModel.oData.Zlic.results[i].Invdate != "" || PModel.oData.Zlic.results[i].Invdate != null)
                        PModel.oData.Zlic.results[i].Invdate = that.dateForSap(PModel.oData.Zlic.results[i].Invdate);
                }

                for (var i = 0; i < PModel.oData.z80d585.results.length; i++) {
                    PModel.oData.z80d585.results[i].ReqId = sReqId;
                }
                for (var i = 0; i < PModel.oData.z80c586.results.length; i++) {
                    PModel.oData.z80c586.results[i].ReqId = sReqId;
                }
                for (var i = 0; i < PModel.oData.Zlic.results.length; i++) {
                    PModel.oData.Zlic.results[i].ReqId = sReqId;
                }
                for (var i = 0; i < PModel.oData.Z_584.results.length; i++) {
                    PModel.oData.Z_584.results[i].ReqId = sReqId;
                    PModel.oData.Z_584.results[i].Pernr = pernr;
                }
                // PModel.oData.z80d585 = PModel.oData.z80d585.results;
                // PModel.oData.z80c586 = PModel.oData.z80c586.results;

                PModel.oData.z_581.Pernr = pernr;
                //PModel.oData.Z_584.Pernr = pernr;

                PModel.oData.z_581.ReqId = sReqId;
                //   //  PModel.oData.Z_584.ReqId = sReqId;
                PModel.oData.ReqId = sReqId;
                //    PModel.oData.ModifiedDate = new Date();
                if (InputFlag === "R") {
                    PModel.oData.ClaimStatus = "REJECTED";
                } else {
                    PModel.oData.ClaimStatus = "APPROVED";
                }

                //     PModel.oData.ReqTp = InputFlag;
                sap.ui.core.BusyIndicator.show();
                this.getView().getModel("TaxDeclModel").create("/HeaderSet", PModel.oData, {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide(0);
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;

                        // if (InputFlag === "S") {

                        //     var yModelData = new sap.ui.model.json.JSONModel(oData);
                        //     that.getView().setModel(yModelData, "TaxHeader");
                        //     //sap.ui.getCore().setModel(yModelData);
                        //     var SubModel = that.getView().getModel("TaxHeader");
                        //     var jModel = new sap.ui.model.json.JSONModel();
                        //     var sData = SubModel.getJSON();
                        //     jModel.setJSON(sData);
                        //     sap.ui.getCore().setModel(jModel, "SavedModel");


                        //     if (licdia == 1) {
                        //         that.bClosedSch();
                        //     }
                        //     sap.m.MessageBox.success("Declaration has been saved temporarily, to save it permanently,Please click submit"
                        //         , {
                        //             styleClass: bCompact ? "sapUiSizeCompact" : ""
                        //         });



                        // } else if (InputFlag === "X") {

                        var yModelData = new sap.ui.model.json.JSONModel(oData);


                        that.getView().setModel(yModelData, "TaxHeader");
                        var SubModel = that.getView().getModel("TaxHeader");
                        var jModel = new sap.ui.model.json.JSONModel();
                        var sData = SubModel.getJSON();
                        jModel.setJSON(sData);
                        sap.ui.getCore().setModel(jModel, "SavedModel");

                        sap.m.MessageBox.success(
                            messageText, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                            emphasizedAction: sap.m.MessageBox.Action.OK,
                            onClose: function (oAction) {
                                if (oAction === "OK") {

                                    sap.ui.core.UIComponent.getRouterFor(that).navTo("Mainapproval");

                                }
                            }
                        });
                        Submitted = 1;

                        //that.setMode(false); // "Pass mode para as true for editable and false for non editable"
                        // that.getOwnerComponent().getRouter().navTo("Pension");

                        // } 
                    }.bind(this),
                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide(0);
                        this.oDataFetch();
                        if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                            sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                        } else {
                            var sMsg = $(oError.responseText).find('message').first().text();
                        }
                        sap.m.MessageBox.error(sMsg);
                    }.bind(this)
                })

            },



            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                that.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                that.getView().byId("btnEScreen").setVisible(true);
                that.getView().byId("btnfScreen").setVisible(false);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                that.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                that.getView().byId("btnfScreen").setVisible(true);
                that.getView().byId("btnEScreen").setVisible(false);
            },

            handleClose: function () {
                var sLayout = "OneColumn";
                that.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            fnChangeRB: function (oEvent) {
                var rbSel = oEvent.getSource().getId();
                var oSelButton = oEvent.getSource().getId().split("--")[2];
                var isSelected = oEvent.mParameters.selected;
                var oth1 = that.getView().byId("rA301").getSelected();
                var oth2 = that.getView().byId("rA302").getSelected();
                var oth3 = that.getView().byId("rA303").getSelected();

                if (isSelected == false && oSelButton == "rA301") {

                    that.getView().byId("sfDT3form1").setVisible(false);
                }
                if (isSelected == false && oSelButton == "rA302") {

                    that.getView().byId("sfDT3form2").setVisible(false);
                }
                if (isSelected == false && oSelButton == "rA303") {

                    that.getView().byId("sfDT3form3").setVisible(false);
                }
                if (isSelected == true && oSelButton == "rA301") {

                    that.getView().byId("sfDT3form1").setVisible(true);

                }
                else if (isSelected == true && (oSelButton == "rA302")) {
                    that.getView().byId("sfDT3form2").setVisible(true);

                }
                else if (isSelected == true && (oSelButton == "rA303")) {
                    that.getView().byId("sfDT3form3").setVisible(true);
                }


            },

            handleUploadComplete: function (oEvent) {
                var fileType = oEvent.getParameter("files")[0].type;
                var oUploadCollection = oEvent.getSource();
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var pgTaxDecl = that.getView().getModel("TaxHeader");
                var uploadedFileNam = fileContent.name;
                var UI_items = oEvent.getSource().getItems();
                for (var a = 0; a < UI_items.length; a++) {
                    if (uploadedFileNam == UI_items[a].getFileName()) {
                        var msg = "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                        MessageBox.success(msg, {
                            title: "Information"
                        });
                        oEvent.getSource().removeItem(a);
                        return;
                    }
                }

                sap.m.MessageToast.show("File Selected");
                var excelContent = [];
                that = this;
                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    this.handleFileSelectF(oEvent);
                } else {
                }
            },

            changeFileUploader: function (oEvent) {
                var size = oEvent.getParameters().files[0].Zsize;
                var size1 = that.fnConvertBtoMB(size);
                that.fnSetProgressBar(size1);
            },


            fnSetProgressBar: function (size1) {
                var vSize = 0;
                var vlen = 0;
                var total = 0;
                var vTempText;
                var vPercent = 0;

                var cModel = that.getView().getModel("TaxHeader");
                if (delflag == 1) {
                    total = +cModel.oData.TotalSize - +size1;
                } else {
                    total = +size1 + +cModel.oData.TotalSize;
                }
                cModel.oData.TotalSize = total.toFixed(2);

                var vSizeStr = Number(total).toFixed(2);
                vTempText = vSizeStr + "MB" + " of 20MB";

                vPercent = ((vSizeStr / 20) * 100);
                var vProgress = that.getView().byId("progInd");
                vProgress.setVisible(true);
                vProgress.setPercentValue(vPercent);
                vProgress.setDisplayValue(vTempText);

                if (vPercent >= 80) {
                    vProgress.setState("Warning");
                }
                if (vPercent == 100) {
                    vProgress.setState("Error");
                }
                if (vPercent < 80) {
                    vProgress.setState("Success");
                }


            },
            fnConvertBtoMB: function (iByte) {
                return (((iByte / 1024) / 1024).toFixed(3));
            },
            fnRemainingTotalFile: function (aFileSize) {
                var cModel = sap.ui.getCore().getModel();
                var vTotalMB = 0;
                if (cModel.oData.AttenbChk == "Y") {
                    vTotalMB = aFileSize
                } else {
                    vTotalMB = that.fnConvertBtoMB(aFileSize);
                }
                var vRemainingMB = 300 - vTotalMB;
                if (vRemainingMB < 20) {
                    return vRemainingMB;
                }
                else {
                    return 20;
                }
            },

            //**************************************************************************************************
            //validate amount & set value state
            //**************************************************************************************************	
            validateAmt: function (oEvent) {
                var oInpFld = oEvent.getSource().getId();
                var fVal = sap.ui.getCore().getControl(oInpFld).getValue().replace(/,/gi, "");;
                var oTable = that.getView().byId("Tblinfo1");
                //var limit = oTable.getItems()[2].
                var fVal = fVal.trim();
                var strD = fVal.split(".");
                var lenD = 0;
                var lenD_1 = 0;
                var mPos1 = fVal.search("-");
                var fFVal = parseFloat(fVal);
                var fNum = isNaN(fVal);
                var mval = 99999999.00;
                var msg = this._oResourceBundle.getText("AmountErrTxt");;//that.errMsgCall('9999','57'); // add msg
                if (strD.length == 2) {
                    lenD = strD[1].length;
                    lenD_1 = strD[0].length;
                }
                else if (strD.length > 2)
                    lenD = 3;
                else {
                    lenD = 0;
                    if (strD.length == 1) {
                        if (strD[0].length > 11)
                            lenD = 5;
                    }
                }
                if (fNum == true || fFVal < 0 || lenD > 2 || lenD_1 > 11 || mPos1 != -1 || fFVal > mval) {
                    that.showErrorMsg(oInpFld, msg, "Error")
                    that.getView().byId("ErrFlag").setText("1")


                    return 1;
                }
                else {
                    that.showErrorMsg(oInpFld, "", "None")
                    that.getView().byId("ErrFlag").setText("0");
                    // that.getView().byId("byErrFlag").setText("0");
                    return 0
                }
            },
            fnAmountChangePan: function (oEvent) {
                var Id = oEvent.getSource().getId();

                var inputvalues = that.getView().byId(Id).getValue();
                var regex = /[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
                if (!regex.test(inputvalues.toUpperCase())) {
                    that.getView().byId(Id).setValue();

                    sap.m.MessageBox.success("invalid PAN Number", {
                        title: "Error"
                    });

                    return regex.test(inputvalues);
                }
                if (that.getView().byId(Id).getValue() != "" || that.getView().byId(Id).getValue() != null) {
                    that.getView().byId(Id).setValueState("None")
                    that.getView().byId(Id).setValue(inputvalues.toUpperCase());
                }

            },
            fnCheckFieldValue: function (oEvent) {
                var Id = oEvent.getSource().getId();
                if (sap.ui.getCore().byId(Id).getValue() != "" || sap.ui.getCore().byId(Id).getValue() != null) {
                    sap.ui.getCore().byId(Id).setValueState("None")
                }

            },
            fnAmountChange: function (oEvent) {
                var Id = oEvent.getSource().getId();
                if (that.getView().byId(Id).getValue() != "" || that.getView().byId(Id).getValue() != null) {
                    that.getView().byId(Id).setValueState("None")
                }

            },
            fndedMandt: function () {
                var amt = that.getView().byId("idedI").getValue().replace(/,/gi, "");
                if (Number(amt) > 0) {
                    that.getView().byId("chb80A").setSelected(true);
                    that.getView().byId("idedI").setValueState("None")
                }
            },

            showErrorMsg: function (oInpFld, msg, state) {

                // changed by AJ 11-10-2019
                if (that.byId(oInpFld) != undefined) {

                    that.byId(oInpFld).setValueStateText(msg);
                    that.byId(oInpFld).setValueState(state);

                } else {

                    sap.ui.getCore().getControl(oInpFld).setValueStateText(msg);
                    sap.ui.getCore().getControl(oInpFld).setValueState(state);
                }

            },


            ////////////////////Attachments
            onCloseAttach: function () {
                that.getView().byId("dAtt").close();
            },
            onCloseAttachHdrc: function () {
                that.getView().byId("dAttC").close();
            },
            fnCommonAtt: function () {
                // debugger;
                var binding = this.getView().byId("fAttColHdrC").getBinding("items");
                var filtersRC = [];
                var rcFilter = "";
                rcFilter = new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.Contains, "Z583");
                filtersRC.push(rcFilter);
                if (binding != undefined) {
                    binding.filter(filtersRC);
                }
                var tab = that.getView().byId("oFrmVersionC");
                that.getView().byId("dAttC").addContent(tab);
                that.getView().byId("dAttC").open();
            },
            fnCommonAttTab4: function () {
                // debugger;
                var binding = this.getView().byId("fAttColHdrC").getBinding("items");
                var filtersRC = [];
                var rcFilter = "";
                rcFilter = new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.Contains, "Z584");
                filtersRC.push(rcFilter);
                if (binding != undefined) {
                    binding.filter(filtersRC);
                }
                var tab = that.getView().byId("oFrmVersionC");
                that.getView().byId("dAttC").addContent(tab);
                that.getView().byId("dAttC").open();
            },


            fChangeUploadC: function (oEvent) {
                var dtp = that.getView().byId("docType").getText();

                attIdentifier = this.getView().byId("docType").getText() + "R" + this.selRowId + "A" + this.selRowId;
                //EOC SD

                var flnm = oEvent.getParameter("files")[0].name;
                var fTyp = oEvent.getParameter("files")[0].type;
                var DocType = that.getView().byId("docType").getText();
                var attModel = new sap.ui.model.odata.ODataModel("/sap/opu/odata/SAP/ZPY_GW INVESTMENT_DEC_SRV/", true);
                var uCont = that.getView().byId("fAttColHdr");
                var lModel = that.getView().getModel("TaxHeader");
                sap.ui.core.BusyIndicator.show(0);
                var oModel = that.getView().getModel();
                var param = "/sap/opu/odata/SAP/ZPY_GW INVESTMENT_DEC_SRV/Attachment(Pernr='" + lModel.oData.Pernr + "',FileName='" + flnm + "',Flag='N',Identifier='" + attIdentifier + "',DocumentId='')";
                uCont.setUploadUrl(param);
                var oCustomerHeaderAccept = new sap.m.UploadCollectionParameter({ name: "Accept", value: "application/json" });
                var oCustomerHeaderRequest = new sap.m.UploadCollectionParameter({ name: "x-csrf-token", value: oModel.getSecurityToken() });
                oModel.refreshSecurityToken(succss => {
                    // alert("hi mi ale")  // success handler, you should be able to get the new token
                }, err => {
                    // error handler
                }, false)
                var oCustomerHeaderSlug = new sap.m.UploadCollectionParameter({ name: "slug", value: encodeURIComponent(flnm) });
                that.getView().byId("fNameU").setText(flnm);
                that.getView().byId("fTypeU").setText(fTyp);
                Source.addHeaderParameter(oCustomerHeaderAccept);
                Source.addHeaderParameter(oCustomerHeaderRequest);
                Source.addHeaderParameter(oCustomerHeaderSlug);
            },


            fCompUplodC: function (oEvent) {
                var oBody = JSON.parse(oEvent.mParameters.files[0].responseRaw);
                if (oBody.d == undefined) {
                    sap.ui.core.BusyIndicator.hide();
                    jQuery.sap.require("sap.m.MessageBox");
                    var msg = oBody.error.innererror.errordetails[0].message;
                    sap.m.MessageBox.show(msg, {
                        icon: sap.m.MessageBox.Icon.ERROR,
                    }); return;
                }
                var oDoguid = oBody.d.Doguid;
                var docUrl = oBody.d.DocUrl;

                var bId = oEvent.getSource().getId();
                var Id = bId.split("--");
                Id = Id[1];

                var DocType = that.getView().byId("docType").getText();
                var oDt = new Date();
                var oFileNm = that.getView().byId("fNameU").getText();
                var oFileTyp = that.getView().byId("fTypeU").getText();
                var lModel = that.getView().getModel("TaxHeader");
                var oModSch = '/AttachmentSet/results';
                var oModel = lModel.getProperty(oModSch);

                var vFileSize = oBody.d.ZfileSize;

                var mRec = {

                    "Dotyp": DocType,
                    "Doguid": oDoguid,
                    "Filename": oFileNm,
                    "ZfileSize": vFileSize,
                    "FileExtn": JPG
                    // "Erfdt" : "\Date(1435104000000)\",' +
                    // "Enbedit" : "",' +
                    // "Enbdele" : "",' +
                    // "Visedit" : "",' +
                    // "Visdel" :  
                };

                var extraRow = $.parseJSON(mRec);
                oModel.push(extraRow);

                var attMod = that.getView().byId(Id).getModel().getData();


                var rec = {
                    "contributor": "",
                    "documentId": '' + oDoguid + '',
                    "enableEdit": false,
                    "visibleEdit": false,
                    "enableDelete": true,
                    "fileName": '' + oFileNm + '',
                    "mimeType": '' + oFileTyp + '',
                    "uploadedDate": '' + oDt + '',
                    "docType": '' + DocType + '',
                    "delFg": "",
                    "url": docUrl
                };


                attMod.items.unshift(rec);
                that.getView().byId(Id).getModel().setData(attMod);
                that.getView().byId(Id).getModel().refresh();
                var attModel = that.getView().byId(Id).getModel().getData()

                var arrLen = attModel.items.filter(function (item) {
                    return item.docType == DocType;
                });

                sap.ui.core.BusyIndicator.hide();

            },



            aDeleC: function (oEvent) {
                var bId = oEvent.getSource().getId();
                var Id = bId.split("--");
                Id = Id[1];
                var sFileNm = oEvent.mParameters.item.mProperties.fileName;
                var iDocId = oEvent.mParameters.item.mProperties.Identifier;
                //var BtnId =  "oButAtt";

                var oFileData = that.getView().byId(Id).getModel().getData();
                var oItems = oFileData.items;
                var uCont = that.getView().byId(Id);

                var aModel = that.getView().getModel("TaxHeader");
                var oModSch = '/Attachment/results';
                var oModel = aModel.getProperty(oModSch);
                var mFile = '';
                var mDocId = '';
                var ctr = 0;
                var oModel = that.getView().getModel();
                var aCtr = aModel.oData.Attachment.results.length;
                for (ctr = 0; ctr < aCtr; ctr++) {
                    mDocId = '' + aModel.oData.Attachment.results[ctr].Identifier + '';
                    if (mDocId == iDocId) {
                        var param = "/Attachment(Pernr='" + lModel.oData.Pernr + "',FileName='" + flnm + "',Flag='N',Identifier='" + attIdentifier + "',DocumentId='')/$value";
                        uCont.setUploadUrl(param);

                        var attModelURL = "/sap/opu/odata/SAP/ZPY_GW INVESTMENT_DEC_SRV/";
                        var attModel = new sap.ui.model.odata.ODataModel(attModelURL, true);
                        attModel.setHeaders({ "Accept": "application/json" });
                        attModel.setHeaders({ name: "x-csrf-token", value: oModel.getSecurityToken() });
                        oModel.refreshSecurityToken(succss => {
                            // alert("hi mi ale")  // success handler, you should be able to get the new token
                        }, err => {
                            // error handler
                        }, false)
                        attModel.setHeaders({ "X-Requested-With": "X" });
                        attModel.remove(param, null, attMSucc, attMErr);
                        oModel.splice(ctr, 1);
                        break;
                    }
                }
                function attMSucc(oEvent) {
                };
                function attMErr(oEvent) {
                    console.log(oEvent);
                };

            },




            fnAttachmentTab3: function () {
                var dtp = 'z583';
                that.getView().byId("docType").setText(dtp);
                that.fnCommonAtt(dtp);

            },
            fnAttachmentTab4: function () {
                var dtp = "z584"
                that.getView().byId("docType").setText(dtp);
                that.fnCommonAttTab4(dtp);

            },
            fnAttachmentTab5: function () {
                var dtp = "z581";
                that.getView().byId("docType").setText(dtp);
                that.fnCommonAtt(dtp);

            },
            fnAttachmentDia: function (oEvent) {
                var docType = "";
                var oId = oEvent.getSource().getId();
                // var sPath = oEvent.getSource().getParent().getBindingContext().sPath;
                var sPath = oEvent.getSource().getParent().getBindingContextPath();
                var Id = sPath.split("/");
                var Id1 = Id[1];
                var index = Id[3];
                // var selRowId = this.getView().byId("Tblinfo2").getModel().getProperty(index).RowNo
                var selRowId = that.getView().getModel("TaxHeader").getProperty(sPath).RowNo;
                this.selRowId = selRowId;
                var identi;
                if (Id1 === "z80c586") {
                    that.getView().byId("docType").setText("z586");
                    identi = "z586" + "R" + this.selRowId + "A"
                }
                else if (Id1 === "z80d585") {
                    that.getView().byId("docType").setText("z585");
                    identi = "z585" + "R" + this.selRowId + "A"
                } else if (Id1 === "Zlic") {
                    that.getView().byId("docType").setText("zLic");
                    identi = "zlic" + "R" + this.selRowId + "A"
                }


                var binding = this.getView().byId("fAttColHdr").getBinding("items");
                var filtersRC = [];
                var rcFilter = "";

                rcFilter = new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.Contains, identi);
                filtersRC.push(rcFilter);

                if (binding != undefined) {
                    binding.filter(filtersRC);
                }

                // SOC checked if one attachment is there.if yes uploadcollection + button disabled
                var attModel = that.getView().byId("fAttColHdr").getModel("AttModel").getData()
                var arrLen = attModel.items.filter(function (item) {
                    return item.Identifier.substring(0, 7) == identi;
                });
                // if(arrLen.length >= 1){
                that.getView().byId("fAttColHdr").setUploadEnabled(false);
                // }else{
                //     that.getView().byId("fAttColHdr").setUploadEnabled(true);
                // }
                //EOC checked if one attachment is there.if yes uploadcollection + button disabled

                that.getView().byId("dAtt").setContentWidth("50%");
                var tab = that.getView().byId("oFrmVersion");

                that.getView().byId("dAtt").addContent(tab);
                that.getView().byId("dAtt").open();


            },

            fChangeUpload: function (oEvent) {
                var Source = oEvent.getSource();
                var bId = oEvent.getSource().getId();


                var Id = bId.split("--");
                Id = Id[1];
                var dtp = this.getView().byId("docType").getText();
                attIdentifier;


                // var tabr1A,tabr2A,tabr3A,tabr4A,tabr5A,tabr6A,tabr7A,tabr8A,tabr9A,tabr10A,tabr11A,tabr12A,tabr13A,tabr14A,tabr15A;
                // var tabr16A,tabr17A,tabr18A,tabr19A,tabr20A,tabr21A,tabr22A,tabr23A,tabr24A,tabr25A,tabr26A,tabr27A,tabr28A,tabr29A,tabr30A,tabr31A,tabr32A,tabr33A;

                //  var Attno = "tabR" +  +this.selRowId + "A"; // tabR1A

                if (dtp == "z585") {
                    tab585 = Number(tab585) + +1;

                    attIdentifier = dtp + "R" + this.selRowId + "A" + tab585;
                } else if (dtp == "z586") {
                    tab586 = Number(tab586) + +1;
                    attIdentifier = dtp + "R" + this.selRowId + "A" + tab586;
                }
                else if (dtp == "zlic") {
                    tablic = Number(tablic) + +1;
                    attIdentifier = dtp + "R" + this.selRowId + "A" + tablic;
                }


                var flnm = oEvent.getParameter("files")[0].name;
                var fTyp = oEvent.getParameter("files")[0].type;

                //files with same name - not allowed

                var UI_items = oEvent.getSource().getItems();
                for (var a = 0; a < UI_items.length; a++) {
                    if (flnm == UI_items[a].getFileName()) {
                        var msg = "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                        sap.m.MessageBox.success(msg, {
                            title: "Information"
                        });
                        //oEvent.getSource().removeItem(a);
                        return;
                    }
                }


                var DocType = that.getView().byId("docType").getText();
                var lModel = that.getView().getModel("TaxHeader");
                // var oModSch = '/Attachment/results';
                // var oModel = lModel.getProperty(oModSch);
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss"
                });
                var date = oDateTimeInstance.format(new Date());

                if (sReqId === "") {
                    sReqId = "TD" + oDateTimeInstance.format(new Date()) + lModel.oData.Pernr;
                    //lModel.oData.ReqId = sReqId;
                }

                var attModel = new sap.ui.model.odata.ODataModel("/sap/opu/odata/SAP/ZPY_GW_INVESTMENT_DEC_APP_SRV/", true);
                var uCont = that.getView().byId("fAttColHdr");

                sap.ui.core.BusyIndicator.show(0);
                var oModel = that.getView().getModel();
                oModel.refreshSecurityToken(succss => {
                    // alert("hi mi ale")  // success handler, you should be able to get the new token
                }, err => {
                    // error handler
                }, false)

                //AttachmentSet/(Pernr='" + lModel.oData.Pernr + "',Flag='N',Identifier='" + attIdentifier + "',Doctyp='" + DocType + "')/
                //(Pernr='" + lModel.oData.Pernr + "',Flag='N',Identifier='" + attIdentifier + "',Doctyp='" + DocType + "')
                var param = "/sap/opu/odata/SAP/ZPY_GW_INVESTMENT_DEC_SRV/AttachmentSet/";
                uCont.setUploadUrl(param);
                var oCustomerHeaderAccept = new sap.m.UploadCollectionParameter({ name: "Accept", value: "application/json" });
                var oCustomerHeaderRequest = new sap.m.UploadCollectionParameter({ name: "x-csrf-token", value: oModel.getSecurityToken() });
                var size = oEvent.getParameters().files[0].size;
                var size1 = that.fnConvertBtoMB(size);
                var comFile = flnm + "|" + lModel.oData.Pernr + "|" + 'N' + "|" + attIdentifier + "|" + sReqId + "|" + size1;
                var oCustomerHeaderSlug = new sap.m.UploadCollectionParameter({ name: "slug", value: comFile });
                that.getView().byId("fNameU").setText(flnm);
                that.getView().byId("fTypeU").setText(fTyp);
                that.getView().byId("zsize").setText(size1);
                Source.addHeaderParameter(oCustomerHeaderAccept);
                Source.addHeaderParameter(oCustomerHeaderRequest);
                Source.addHeaderParameter(oCustomerHeaderSlug);



                that.fnSetProgressBar(size1);

            },

            getStream: function () {
                //Pernr='" + lModel.oData.Pernr + "',Flag='N',Identifier='" + attIdentifier + "',Doctyp='" + DocType + "'

                that.getView().getModel().read("/Attachment", {

                })
            },
            fCompUpload: function (oEvent) {
                sap.ui.core.BusyIndicator.hide();
                var oBody = JSON.parse(oEvent.mParameters.files[0].responseRaw);
                if (oBody.d == undefined) {
                    sap.ui.core.BusyIndicator.hide();
                    jQuery.sap.require("sap.m.MessageBox");
                    var msg = oBody.error.innererror.errordetails[0].message;
                    sap.m.MessageBox.show(msg, {
                        icon: sap.m.MessageBox.Icon.ERROR,
                    }); return;
                }


                var Url = oBody.d.Url;
                // var docUrl = oBody.d.DocUrl;

                var bId = oEvent.getSource().getId();
                var Id = bId.split("--");
                Id = Id[0];

                var DocType = that.getView().byId("docType").getText();
                var oDt = new Date();
                var oFileNm = that.getView().byId("fNameU").getText();
                var oFileTyp = that.getView().byId("fTypeU").getText();
                var zsize = that.getView().byId("zsize").getText();
                var lModel = that.getView().getModel("TaxHeader");

                var attMod = that.getView().byId("fAttColHdr").getModel("AttModel").getData();
                var rec = {
                    "Identifier": '' + attIdentifier + '',
                    "fileName": '' + oFileNm + '',
                    "mimeType": '' + oFileTyp + '',
                    "docType": '' + DocType + '',
                    "Zsize": '' + zsize + '',
                    "url": '' + Url + ''
                };


                attMod.items.unshift(rec);
                that.getView().byId("fAttColHdr").getModel("AttModel").setData(attMod);
                that.getView().byId("fAttColHdr").getModel("AttModel").refresh();
                var attModel = that.getView().byId("fAttColHdr").getModel("AttModel").getData()

                var arrLen = attModel.items.filter(function (item) {
                    return item.docType == DocType;
                });
                if (arrLen.length >= 1) {
                    that.getView().byId("fAttColHdr").setUploadEnabled(false);
                }

                sap.ui.core.BusyIndicator.hide();

            },
            fTypMissmatch: function () {
                var fileFin = "Allowed file type are JPEG and PDF"
                //sap.ui.getCore().getControl("oDiaStepAtt").setBusy(false);
                //sap.ui.commons.MessageBox.alert(fileFin);
                sap.m.MessageBox.show(fileFin, {
                    icon: sap.m.MessageBox.Icon.INFORMATION,
                    title: "Information"
                });
                return 0;
            },

            fSizeExceed: function () {

                var fileFin = "Maximum file size is 1MB for upload"
                //sap.ui.getCore().getControl("oDiaStepAtt").setBusy(false);
                //sap.ui.commons.MessageBox.alert(fileFin);
                sap.m.MessageBox.show(fileFin, {
                    icon: sap.m.MessageBox.Icon.INFORMATION,
                    title: "Information"
                });
                return 0;
                //sap.m.MessageToast.show(fileFin,{ duration: 5000, at : "End Bottom"});
            },
            aDele: function (oEvent) {
                var bId = oEvent.getSource().getId();
                var Id = bId.split("--");
                Id = Id[1];
                var sFileNm = oEvent.mParameters.item.mProperties.fileName;
                var iDocId = oEvent.mParameters.item.mProperties.documentId;
                //var BtnId =  "oButAtt";

                var oFileData = that.getView().byId("fAttColHdr").getModel("AttModel").getData();
                var oItems = oFileData.items;
                var uCont = that.getView().byId("fAttColHdr");
                var aModel = that.getView().getModel("TaxHeader");
                var oModSch = '/Attachment/results';
                var oModel = aModel.getProperty(oModSch);
                var mFile = '';
                var mDocId = '';
                var Zsize;
                var ctr = 0;
                var oModel = that.getView().getModel();
                oModel.refreshSecurityToken(succss => {
                    // alert("hi mi ale")  // success handler, you should be able to get the new token
                }, err => {
                    // error handler
                }, false)
                var DocType = that.getView().byId("docType").getText();
                var aCtr = aModel.oData.Attachment.results.length;
                for (ctr = 0; ctr < aCtr; ctr++) {
                    mDocId = '' + aModel.oData.Attachment.results[ctr].Identifier + '';
                    Zsize = '' + aModel.oData.Attachment.results[ctr].Zsize + '';
                    if (mDocId == iDocId) {

                        // var param = "/sap/opu/odata/SAP/ZPY_GW_INVESTMENT_DEC_SRV/AttachmentSet/";
                        // uCont.setUploadUrl(param);
                        var param = "/AttachmentSet(Pernr='" + aModel.oData.Pernr + "',Flag='D',Identifier='" + iDocId + "',DocType='" + DocType + "',ReqId='" + sReqId + "')/$value";
                        uCont.setUploadUrl(param);

                        var attModelURL = "/sap/opu/odata/SAP/ZPY_GW_INVESTMENT_DEC_SRV/";
                        var attModel = new sap.ui.model.odata.ODataModel(attModelURL, true);
                        attModel.setHeaders({ "Accept": "application/json" });
                        attModel.setHeaders({ name: "x-csrf-token", value: oModel.getSecurityToken() });
                        // var comFile = sFileNm + "|" + aModel.oData.Pernr + "|" + 'D' + "|" + iDocId +"|"+ sReqId ;
                        //   attModel.setHeaders({ name: "slug", value: comFile });
                        // attModel.setHeaders({ "X-Requested-With": "X" });
                        attModel.remove(param, null, attMSucc, attMErr);
                        aModel.oData.Attachment.results.splice(ctr, 1);
                        break;
                    }
                }

                function attMSucc(oEvent) {

                };
                function attMErr(oEvent) {
                    console.log(oEvent);
                };

                var bSetData = false;
                var index = 0;
                var tItems = oItems.length;
                for (index = 0; index < tItems; index++) {
                    if (oItems[index].Identifier == iDocId) {
                        oItems.splice(index, 1);

                        bSetData = true;
                        break;
                    };
                };
                if (bSetData === true) {
                    that.getView().byId("fAttColHdr").getModel("AttModel").setData(oFileData);

                    delflag = 1;
                    that.fnSetProgressBar(Zsize);
                    delflag = 0;


                    // that.getView().byId(Id).getModel().setData(oFileData);
                };

                var DocType = that.getView().byId("docType").getText();

                var attModel = that.getView().byId("fAttColHdr").getModel("AttModel").getData();

                var arrLen = attModel.items.filter(function (item) {
                    return item.docType == DocType;
                });
                that.getView().byId("fAttColHdr").setUploadEnabled(false);

            },

            // Get details of other user
            onPressSwitchUser: function (oEvent) {
                MasterView.onPressSwitchUser(oEvent, this, "TaxHeader");
            },
            fnLic: function (oEvent) {

                if (!this.SchDia) {
                    this.SchDia = sap.ui.xmlfragment(
                        "zpayrolapproval.Fragment.LicAddInfo", this);
                    this.getView().addDependent(this.SchDia);
                }
                var oId = oEvent.getSource().getId();

                sPath = oEvent.getSource().getParent().getBindingContextPath();
                var Id = sPath.split("/");
                var Id1 = Id[1];
                var index = Id[3];

                var selRowId = that.getView().getModel("TaxHeader").getProperty(sPath).RowNo;
                selRowId1 = selRowId;
                RowIDVal = that.getView().getModel("TaxHeader").getProperty(sPath);
                var oBinding = sap.ui.getCore().byId("tlic").getBinding("items");
                oBinding.filter([]);
                var filters = [];
                var oFilters = new sap.ui.model.Filter("RowNo", sap.ui.model.FilterOperator.EQ, selRowId1);
                filters.push(oFilters);
                var filterObj = new sap.ui.model.Filter({ filters: filters });
                oBinding.filter(filterObj);
                that.onDetailCalculation(oEvent);
                licdia = 1;
                this.SchDia.open();
            },

            bClosedSch: function () {
                //sap.ui.getCore().setModel(yModelData);
                //             var SubModel = that.getView().getModel("TaxHeader");
                // var jModel = new sap.ui.model.json.JSONModel();
                // var sData = SubModel.getJSON();
                // jModel.setJSON(sData);
                // sap.ui.getCore().setModel(jModel,"SavedModel");

                // var yModelData = sap.ui.getCore().getModel("SavedModel");
                // that.getView().setModel(yModelData,"TaxHeader");  

                this.SchDia.close();
                licdia = 0;

                var SubModel = sap.ui.getCore().getModel("SavedModel");
                var jModel = new sap.ui.model.json.JSONModel();
                var sData = SubModel.getJSON();
                jModel.setJSON(sData);
                sap.ui.getCore().setModel(jModel, "TaxHeader");

            },
            closeSchDia: function () {

                var oBinding = sap.ui.getCore().byId("tlic").getBinding("items");

                var dialog = new sap.m.Dialog({
                    title: "Confirmation",
                    type: 'Message',
                    content: [
                        new sap.m.Text({
                            text: "Do you want to close it"
                        }),
                    ],
                    beginButton: new sap.m.Button({
                        text: "Yes",
                        press: function () {
                            that.bClosedSch();
                            dialog.close()
                            dialog.destroy();
                        },

                    }),
                    endButton: new sap.m.Button({
                        text: "Cancel",
                        press: function () {
                            dialog.close()
                            dialog.destroy();
                        },
                    }),
                    afterClose: function () {
                        dialog.destroy();
                    }
                });
                dialog.open();

            },
            //Row add and delete of fragments
            onLic_AddRow: function (oEvent) {
                var oModSch = '/Zlic/results/';
                var coreModel = that.getView().getModel("TaxHeader");
                var oModelData = that.getView().getModel("TaxHeader").getProperty(oModSch);
                var len = oModelData.length;
                var lineno = len + 1;
                // if(selRowId1 ===1)
                // {
                //   var type =  "Payment towards Life Insurance Policy";
                // }
                if (lineno > 999)
                    return;

                oModelData.push({
                    SrNo: lineno,
                    RowNo: selRowId1,
                    Pernr: pernr,
                    ReqId: sReqId,
                    Invtype: '',
                    Invdate: null,
                    Invno: '',
                    Invholdname: '',
                    Relationship: '',
                    Pramt: "0.00",
                    Actpramt: "0.00",
                });
                var oBinding = sap.ui.getCore().byId("tlic").getBinding("items");
                coreModel.refresh();
                coreModel.updateBindings();
            },

            onLic_DelRow: function (oEvent) {
                var oModSch = '/Zlic/results/';
                var coreModel = that.getView().getModel("TaxHeader");
                var oModel = that.getView().getModel("TaxHeader");//.getProperty(oModSch);  
                var length = oModel.oData.Zlic.results.length;
                var lineno = length + 1;
                var id = oEvent.getSource().getId();
                var sPath1 = oEvent.getSource().oPropagatedProperties.oBindingContexts.TaxHeader.sPath;
                var Id = sPath1.split("/");
                var Id1 = Id[1];
                var index = Number(Id[3]);
                if (index == 0 && oModel.oData.Zlic.results.length == 1) {
                    oModel.oData.Zlic.results[index].SrNo = 1;
                    oModel.oData.Zlic.results[index].RowNo = selRowId1;
                    oModel.oData.Zlic.results[index].Pernr = pernr;
                    oModel.oData.Zlic.results[index].ReqId = sReqId;
                    oModel.oData.Zlic.results[index].Invtype = "";
                    oModel.oData.Zlic.results[index].Invdate = null;
                    oModel.oData.Zlic.results[index].Invno = "";
                    oModel.oData.Zlic.results[index].Invholdname = "";
                    oModel.oData.Zlic.results[index].Relationship = "";
                    oModel.oData.Zlic.results[index].Pramt = "0.00";
                    oModel.oData.Zlic.results[index].Actpramt = "0.00";
                }
                else {
                    for (var i = index; i < length; i++) {
                        if (i != length - 1) {
                            oModel.oData.Zlic.results[i] = oModel.oData.Zlic.results[i + 1]
                        }
                    }

                    if (index == length - 1)
                        oModel.oData.Zlic.results.splice(index, 1)
                    else
                        oModel.oData.Zlic.results.splice(length - 1, 1);

                    for (var i = 0; i < oModel.oData.Zlic.results.length; i++) {
                        oModel.oData.Zlic.results[i].SrNo = i + 1;
                    }
                }
                coreModel.refresh();
                coreModel.updateBindings();
                that.onDetailCalculation(oEvent);
            },

            onDetailCalculation: function (oEvent) {
                var coreModel = that.getView().getModel("TaxHeader");
                //   var sPath = oEvent.getSource().oPropagatedProperties.oBindingContexts.TaxHeader.sPath;
                var Id = sPath.split("/");
                var Id1 = Id[1];

                var OPremVal = 0, ActualVal = 0, TotPremVal = 0, TotActualVal = 0;

                sap.ui.getCore().byId("tlic").getItems().forEach(function (item, index) {

                    OPremVal = +item.getCells()[6].getValue().replace(/,/gi, "");
                    TotPremVal = TotPremVal + OPremVal;

                    ActualVal = +item.getCells()[7].getValue().replace(/,/gi, "");
                    TotActualVal = TotActualVal + ActualVal;
                });
                // that.getView().byId
                if (Id1 === "z80c586") {
                    RowIDVal.Ain = TotActualVal;
                } else {
                    RowIDVal.Acn = TotActualVal;
                }
                coreModel.refresh();
                coreModel.updateBindings();
            }
        });
    });
